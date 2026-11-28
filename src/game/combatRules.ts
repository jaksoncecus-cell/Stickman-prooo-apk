/**
 * Pure combat and physics calculations for Stickman Pro Combat
 */

export interface HitReaction {
  damage: number;
  velX: number;
  velY: number;
  color: string;
  isHeavy: boolean;
}

export function calculateHitReaction(reactionType: string, fromDir: number): HitReaction {
  let damage = 8;
  let velX = fromDir * 6;
  let velY = 0;
  let color = '#fff';
  let isHeavy = false;

  if (reactionType === 'hit_1') {
    velX = fromDir * 6;
    damage = 8;
    color = '#fff';
    isHeavy = false;
  } else if (reactionType === 'hit_2') {
    velX = fromDir * 3;
    damage = 12;
    color = '#fff';
    isHeavy = false;
  } else if (reactionType === 'hit_3') {
    velX = fromDir * 26;
    damage = 18;
    color = '#facc15';
    isHeavy = true;
  } else if (reactionType === 'hit_launch') {
    velX = fromDir * 12;
    velY = -34;
    damage = 24;
    color = '#0ea5e9';
    isHeavy = true;
  } else if (reactionType === 'mega_punch') {
    velX = fromDir * 40;
    velY = -18;
    damage = 95;
    color = '#f59e0b';
    isHeavy = true;
  } else if (reactionType === 'stun_hit') {
    velX = fromDir * 2;
    velY = 0;
    damage = 20;
    color = '#f59e0b';
    isHeavy = true;
  } else if (reactionType === 'kick_heavy') {
    velX = fromDir * 32;
    velY = -8;
    damage = 28;
    color = '#facc15';
    isHeavy = true;
  } else if (reactionType === 'lightning_strike') {
    velX = fromDir * 48;
    velY = -12;
    damage = 105;
    color = '#38bdf8';
    isHeavy = true;
  } else if (reactionType === 'lightning_slice') {
    velX = fromDir * 4;
    velY = 0;
    damage = 20;
    color = '#67e8f9';
    isHeavy = true;
  } else if (reactionType === 'thunder_slam') {
    velX = fromDir * 10;
    velY = -24;
    damage = 70;
    color = '#facc15';
    isHeavy = true;
  } else if (reactionType === 'wall_slam') {
    velX = fromDir * 45;
    velY = -4;
    damage = 40;
    color = '#ef4444';
    isHeavy = true;
  } else if (reactionType === 'dragon_punch') {
    velX = fromDir * 10;
    velY = -2;
    damage = 16;
    color = '#f97316';
    isHeavy = false;
  } else if (reactionType === 'dragon_push_away') {
    velX = fromDir * 42;
    velY = -3;
    damage = 24;
    color = '#ef4444';
    isHeavy = true;
  } else if (reactionType === 'fat_dragon_slam') {
    velX = fromDir * 14;
    velY = -26;
    damage = 115;
    color = '#ef4444';
    isHeavy = true;
  } else if (reactionType === 'gigan_dragon_strike') {
    velX = fromDir * 4;
    velY = -2;
    damage = 10;
    color = '#f97316';
    isHeavy = true;
  } else if (reactionType === 'gigan_dragon_finisher') {
    velX = fromDir * 46;
    velY = -12;
    damage = 45;
    color = '#ef4444';
    isHeavy = true;
  } else if (reactionType === 'bubble_snipe') {
    velX = fromDir * 28;
    velY = -8;
    damage = 28;
    color = '#ec4899';
    isHeavy = true;
  } else if (reactionType === 'gum_pack_splat') {
    velX = fromDir * 6;
    velY = 0;
    damage = 25;
    color = '#f43f5e';
    isHeavy = true;
  } else if (reactionType === 'gum_cluster_hit') {
    velX = fromDir * 5;
    velY = -3;
    damage = 12;
    color = '#f472b6';
    isHeavy = true;
  } else if (reactionType === 'gum_pack_finisher') {
    velX = fromDir * 46;
    velY = -14;
    damage = 50;
    color = '#ec4899';
    isHeavy = true;
  } else if (reactionType === 'gum_sword_slash') {
    velX = fromDir * 24;
    velY = -4;
    damage = 50;
    color = '#ec4899';
    isHeavy = true;
  } else if (reactionType === 'gum_sword_uppercut') {
    velX = fromDir * 18;
    velY = -18;
    damage = 55;
    color = '#f43f5e';
    isHeavy = true;
  } else if (reactionType === 'titan_heavy_1') {
    velX = fromDir * 8;
    velY = 0;
    damage = 38;
    color = '#f59e0b';
    isHeavy = true;
  } else if (reactionType === 'titan_heavy_2') {
    velX = fromDir * 14;
    velY = -2;
    damage = 45;
    color = '#d97706';
    isHeavy = true;
  } else if (reactionType === 'titan_heavy_3') {
    velX = fromDir * 38;
    velY = -6;
    damage = 58;
    color = '#ea580c';
    isHeavy = true;
  } else if (reactionType === 'titan_ground_slam') {
    velX = fromDir * 4;
    velY = 22;
    damage = 60;
    color = '#f59e0b';
    isHeavy = true;
  } else if (reactionType === 'titan_wall_throw') {
    velX = fromDir * 50;
    velY = -2;
    damage = 45;
    color = '#d97706';
    isHeavy = true;
  } else if (reactionType === 'titan_rock_explosion') {
    velX = fromDir * 22;
    velY = -14;
    damage = 85;
    color = '#ea580c';
    isHeavy = true;
  } else if (reactionType === 'titan_ground_rebound') {
    velX = fromDir * 6;
    velY = -38;
    damage = 45;
    color = '#f59e0b';
    isHeavy = true;
  } else if (reactionType === 'titan_air_smash') {
    velX = fromDir * 8;
    velY = -5;
    damage = 35;
    color = '#d97706';
    isHeavy = true;
  } else if (reactionType === 'titan_mega_slamdown') {
    velX = fromDir * 10;
    velY = 28;
    damage = 65;
    color = '#ea580c';
    isHeavy = true;
  } else if (reactionType === 'master_fast_1') {
    velX = fromDir * 3;
    velY = 0;
    damage = 8;
    color = '#8b5cf6';
    isHeavy = false;
  } else if (reactionType === 'master_fast_2') {
    velX = fromDir * 4;
    velY = 0;
    damage = 10;
    color = '#a855f7';
    isHeavy = false;
  } else if (reactionType === 'master_fast_3') {
    velX = fromDir * 6;
    velY = 0;
    damage = 14;
    color = '#c084fc';
    isHeavy = false;
  } else if (reactionType === 'master_heavy_4') {
    velX = fromDir * 18;
    velY = -3;
    damage = 22;
    color = '#ec4899';
    isHeavy = true;
  } else if (reactionType === 'master_push_away_5') {
    velX = fromDir * 44;
    velY = -4;
    damage = 32;
    color = '#8b5cf6';
    isHeavy = true;
  } else if (reactionType === 'master_karambit_slice') {
    velX = fromDir * 10;
    velY = -36;
    damage = 30;
    color = '#f43f5e';
    isHeavy = true;
  } else if (reactionType === 'master_gut_punch') {
    velX = fromDir * 2;
    velY = 0;
    damage = 30;
    color = '#a855f7';
    isHeavy = true;
  } else if (reactionType === 'master_rush_lift') {
    velX = fromDir * 4;
    velY = -10;
    damage = 25;
    color = '#8b5cf6';
    isHeavy = true;
  } else if (reactionType === 'master_rush_uppercut') {
    velX = fromDir * 16;
    velY = -38;
    damage = 65;
    color = '#c084fc';
    isHeavy = true;
  } else if (reactionType === 'master_minigun_bullet') {
    velX = fromDir * 2;
    velY = 2;
    damage = 6;
    color = '#fbbf24';
    isHeavy = false;
  } else if (reactionType === 'master_minigun_finish') {
    velX = fromDir * 34;
    velY = -10;
    damage = 25;
    color = '#f59e0b';
    isHeavy = true;
  } else if (reactionType === 'light_fast_1') {
    velX = fromDir * 3.5;
    velY = 0;
    damage = 8;
    color = '#fef08a';
    isHeavy = false;
  } else if (reactionType === 'light_fast_2') {
    velX = fromDir * 4.5;
    velY = 0;
    damage = 10;
    color = '#fef08a';
    isHeavy = false;
  } else if (reactionType === 'light_fast_3') {
    velX = fromDir * 6;
    velY = 0;
    damage = 12;
    color = '#facc15';
    isHeavy = false;
  } else if (reactionType === 'light_heavy_4') {
    velX = fromDir * 14;
    velY = -3;
    damage = 16;
    color = '#fbbf24';
    isHeavy = true;
  } else if (reactionType === 'light_burst_5') {
    velX = fromDir * 42;
    velY = -4;
    damage = 26;
    color = '#f59e0b';
    isHeavy = true;
  } else if (reactionType === 'light_uppercut_slice') {
    velX = fromDir * 8;
    velY = -32;
    damage = 30;
    color = '#fef08a';
    isHeavy = true;
  } else if (reactionType === 'light_mini_laser') {
    velX = fromDir * 18;
    velY = -6;
    damage = 32;
    color = '#fde047';
    isHeavy = true;
  } else if (reactionType === 'light_zigzag_strike') {
    velX = fromDir * 3;
    velY = -1;
    damage = 18;
    color = '#fef08a';
    isHeavy = true;
  } else if (reactionType === 'light_zigzag_finish') {
    velX = fromDir * 36;
    velY = -16;
    damage = 65;
    color = '#ffffff';
    isHeavy = true;
  } else if (reactionType === 'light_solar_tick') {
    velX = fromDir * 1.5;
    velY = 0.5;
    damage = 12;
    color = '#facc15';
    isHeavy = false;
  } else if (reactionType === 'light_supernova_blast') {
    velX = fromDir * 46;
    velY = -22;
    damage = 80;
    color = '#ffffff';
    isHeavy = true;
  } else if (reactionType === 'flash_jab_1') {
    velX = fromDir * 4;
    velY = 0;
    damage = 9;
    color = '#facc15';
    isHeavy = false;
  } else if (reactionType === 'flash_cross_2') {
    velX = fromDir * 5;
    velY = 0;
    damage = 11;
    color = '#38bdf8';
    isHeavy = false;
  } else if (reactionType === 'flash_flurry_3') {
    velX = fromDir * 7;
    velY = 0;
    damage = 15;
    color = '#ef4444';
    isHeavy = false;
  } else if (reactionType === 'flash_kick_4') {
    velX = fromDir * 26;
    velY = -6;
    damage = 24;
    color = '#facc15';
    isHeavy = true;
  } else if (reactionType === 'flash_sonic_5') {
    velX = fromDir * 42;
    velY = -8;
    damage = 30;
    color = '#ef4444';
    isHeavy = true;
  } else if (reactionType === 'flash_uppercut_bolt') {
    velX = fromDir * 10;
    velY = -34;
    damage = 26;
    color = '#facc15';
    isHeavy = true;
  } else if (reactionType === 'flash_cannon_beam') {
    velX = fromDir * 48;
    velY = -14;
    damage = 115;
    color = '#38bdf8';
    isHeavy = true;
  } else if (reactionType === 'flash_blitz_slash') {
    velX = fromDir * 3;
    velY = -1;
    damage = 18;
    color = '#facc15';
    isHeavy = true;
  } else if (reactionType === 'flash_thunder_crater') {
    velX = fromDir * 12;
    velY = -26;
    damage = 72;
    color = '#ef4444';
    isHeavy = true;
  } else if (reactionType === 'flash_vortex_tick') {
    velX = fromDir * 1.5;
    velY = -2;
    damage = 12;
    color = '#facc15';
    isHeavy = false;
  } else if (reactionType === 'flash_infinite_mass_punch') {
    velX = fromDir * 54;
    velY = -20;
    damage = 95;
    color = '#ffffff';
    isHeavy = true;
  } else if (reactionType === 'superman_jab_1') {
    velX = fromDir * 4.5;
    velY = 0;
    damage = 10;
    color = '#60a5fa';
    isHeavy = false;
  } else if (reactionType === 'superman_cross_2') {
    velX = fromDir * 6;
    velY = 0;
    damage = 13;
    color = '#3b82f6';
    isHeavy = false;
  } else if (reactionType === 'superman_smash_3') {
    velX = fromDir * 14;
    velY = -3;
    damage = 18;
    color = '#facc15';
    isHeavy = true;
  } else if (reactionType === 'superman_boom_4') {
    velX = fromDir * 44;
    velY = -8;
    damage = 28;
    color = '#ef4444';
    isHeavy = true;
  } else if (reactionType === 'superman_uppercut') {
    velX = fromDir * 10;
    velY = -35;
    damage = 30;
    color = '#facc15';
    isHeavy = true;
  } else if (reactionType === 'superman_heat_tick') {
    velX = fromDir * 3;
    velY = -1;
    damage = 22;
    color = '#ef4444';
    isHeavy = false;
  } else if (reactionType === 'superman_heat_blast') {
    velX = fromDir * 38;
    velY = -16;
    damage = 52;
    color = '#f97316';
    isHeavy = true;
  } else if (reactionType === 'superman_arctic_shatter') {
    velX = fromDir * 40;
    velY = -26;
    damage = 130;
    color = '#67e8f9';
    isHeavy = true;
  } else if (reactionType === 'superman_solar_blitz') {
    velX = fromDir * 4;
    velY = -2;
    damage = 25;
    color = '#fef08a';
    isHeavy = true;
  } else if (reactionType === 'superman_solar_nova') {
    velX = fromDir * 52;
    velY = -22;
    damage = 110;
    color = '#facc15';
    isHeavy = true;
  } else if (reactionType === 'mech_wrench_1') {
    velX = fromDir * 5;
    velY = 0;
    damage = 11;
    color = '#94a3b8';
    isHeavy = false;
  } else if (reactionType === 'mech_shotgun_2') {
    velX = fromDir * 9;
    velY = 0;
    damage = 15;
    color = '#fbbf24';
    isHeavy = false;
  } else if (reactionType === 'mech_robot_smash_3') {
    velX = fromDir * 16;
    velY = -4;
    damage = 20;
    color = '#f97316';
    isHeavy = true;
  } else if (reactionType === 'mech_cannon_4') {
    velX = fromDir * 44;
    velY = -8;
    damage = 28;
    color = '#ef4444';
    isHeavy = true;
  } else if (reactionType === 'mech_uppercut') {
    velX = fromDir * 8;
    velY = -34;
    damage = 28;
    color = '#f97316';
    isHeavy = true;
  } else if (reactionType === 'mech_rail_snipe') {
    velX = fromDir * 18;
    velY = -4;
    damage = 22;
    color = '#38bdf8';
    isHeavy = true;
  } else if (reactionType === 'mech_rocket_hit') {
    velX = fromDir * 24;
    velY = -10;
    damage = 24;
    color = '#f97316';
    isHeavy = true;
  } else if (reactionType === 'mech_grenade_blast') {
    velX = fromDir * 36;
    velY = -28;
    damage = 48;
    color = '#ef4444';
    isHeavy = true;
  } else if (reactionType === 'mech_gatling_tick') {
    velX = fromDir * 2.5;
    velY = -1;
    damage = 16;
    color = '#fbbf24';
    isHeavy = false;
  } else if (reactionType === 'mech_gatling_finish') {
    velX = fromDir * 42;
    velY = -16;
    damage = 45;
    color = '#38bdf8';
    isHeavy = true;
  } else if (reactionType === 'mech_bomb_tick') {
    velX = fromDir * 2;
    velY = -4;
    damage = 20;
    color = '#f97316';
    isHeavy = false;
  } else if (reactionType === 'mech_bomb_finish') {
    velX = fromDir * 44;
    velY = -24;
    damage = 58;
    color = '#ef4444';
    isHeavy = true;
  } else if (reactionType === 'mech_overdrive_smash') {
    velX = fromDir * 4;
    velY = -2;
    damage = 32;
    color = '#f97316';
    isHeavy = true;
  } else if (reactionType === 'mech_overdrive_beam') {
    velX = fromDir * 3;
    velY = -2;
    damage = 38;
    color = '#38bdf8';
    isHeavy = true;
  } else if (reactionType === 'mech_overdrive_finish') {
    velX = fromDir * 52;
    velY = -24;
    damage = 95;
    color = '#f97316';
    isHeavy = true;
  } else if (reactionType === 'cloner_jab_1') {
    velX = fromDir * 4.5;
    velY = 0;
    damage = 11;
    color = '#34d399';
    isHeavy = false;
  } else if (reactionType === 'cloner_clone_cross_2') {
    velX = fromDir * 6.5;
    velY = 0;
    damage = 14;
    color = '#22d3ee';
    isHeavy = false;
  } else if (reactionType === 'cloner_pincer_3') {
    velX = fromDir * 14;
    velY = -3;
    damage = 18;
    color = '#10b981';
    isHeavy = true;
  } else if (reactionType === 'cloner_sync_4') {
    velX = fromDir * 44;
    velY = -8;
    damage = 26;
    color = '#34d399';
    isHeavy = true;
  } else if (reactionType === 'cloner_uppercut') {
    velX = fromDir * 9;
    velY = -34;
    damage = 26;
    color = '#22d3ee';
    isHeavy = true;
  } else if (reactionType === 'cloner_far_ambush') {
    velX = fromDir * 18;
    velY = -5;
    damage = 20;
    color = '#10b981';
    isHeavy = true;
  } else if (reactionType === 'cloner_clone_hit') {
    velX = fromDir * 7;
    velY = -2;
    damage = 12;
    color = '#34d399';
    isHeavy = false;
  } else if (reactionType === 'cloner_army_tick') {
    velX = fromDir * 3;
    velY = -2;
    damage = 19;
    color = '#34d399';
    isHeavy = false;
  } else if (reactionType === 'cloner_army_finish') {
    velX = fromDir * 46;
    velY = -18;
    damage = 42;
    color = '#22d3ee';
    isHeavy = true;
  } else if (reactionType === 'cloner_swap_tick') {
    velX = fromDir * 4;
    velY = -3;
    damage = 24;
    color = '#22d3ee';
    isHeavy = true;
  } else if (reactionType === 'cloner_swap_finish') {
    velX = fromDir * 48;
    velY = -22;
    damage = 55;
    color = '#10b981';
    isHeavy = true;
  } else if (reactionType === 'cloner_hive_tick') {
    velX = fromDir * 2.5;
    velY = -2;
    damage = 20;
    color = '#34d399';
    isHeavy = true;
  } else if (reactionType === 'cloner_hive_finish') {
    velX = fromDir * 54;
    velY = -24;
    damage = 68;
    color = '#67e8f9';
    isHeavy = true;
  } else if (reactionType === 'qattara_slash_1') {
    velX = fromDir * 4;
    velY = 0;
    damage = 10;
    color = '#e2e8f0';
    isHeavy = false;
  } else if (reactionType === 'qattara_slash_2') {
    velX = fromDir * 5.5;
    velY = 0;
    damage = 12;
    color = '#38bdf8';
    isHeavy = false;
  } else if (reactionType === 'qattara_slash_3') {
    velX = fromDir * 8;
    velY = -2;
    damage = 15;
    color = '#f43f5e';
    isHeavy = false;
  } else if (reactionType === 'qattara_slash_4') {
    velX = fromDir * 16;
    velY = -4;
    damage = 20;
    color = '#fb7185';
    isHeavy = true;
  } else if (reactionType === 'qattara_slash_5') {
    velX = fromDir * 46;
    velY = -8;
    damage = 30;
    color = '#f43f5e';
    isHeavy = true;
  } else if (reactionType === 'qattara_uppercut') {
    velX = fromDir * 10;
    velY = -36;
    damage = 28;
    color = '#38bdf8';
    isHeavy = true;
  } else if (reactionType === 'qattara_wave_slash') {
    velX = fromDir * 24;
    velY = -6;
    damage = 24;
    color = '#f43f5e';
    isHeavy = true;
  } else if (reactionType === 'qattara_tempest_tick') {
    velX = fromDir * 3;
    velY = -2;
    damage = 17;
    color = '#fb7185';
    isHeavy = false;
  } else if (reactionType === 'qattara_tempest_finish') {
    velX = fromDir * 44;
    velY = -20;
    damage = 50;
    color = '#f43f5e';
    isHeavy = true;
  } else if (reactionType === 'qattara_iai_slash') {
    velX = fromDir * 2;
    velY = 0;
    damage = 25;
    color = '#e2e8f0';
    isHeavy = true;
  } else if (reactionType === 'qattara_iai_detonate') {
    velX = fromDir * 48;
    velY = -18;
    damage = 65;
    color = '#f43f5e';
    isHeavy = true;
  } else if (reactionType === 'qattara_rain_blade') {
    velX = fromDir * 2;
    velY = 2;
    damage = 15;
    color = '#38bdf8';
    isHeavy = false;
  } else if (reactionType === 'qattara_rain_finish') {
    velX = fromDir * 54;
    velY = -24;
    damage = 80;
    color = '#f43f5e';
    isHeavy = true;
  } else if (reactionType === 'dragon2_claw_1') {
    velX = fromDir * 4.5;
    velY = 0;
    damage = 11;
    color = '#f97316';
    isHeavy = false;
  } else if (reactionType === 'dragon2_claw_2') {
    velX = fromDir * 6;
    velY = 0;
    damage = 13;
    color = '#fbbf24';
    isHeavy = false;
  } else if (reactionType === 'dragon2_tail_3') {
    velX = fromDir * 10;
    velY = -2;
    damage = 16;
    color = '#ef4444';
    isHeavy = false;
  } else if (reactionType === 'dragon2_wing_4') {
    velX = fromDir * 18;
    velY = -5;
    damage = 20;
    color = '#f97316';
    isHeavy = true;
  } else if (reactionType === 'dragon2_roar_5') {
    velX = fromDir * 48;
    velY = -10;
    damage = 30;
    color = '#fef08a';
    isHeavy = true;
  } else if (reactionType === 'dragon2_uppercut') {
    velX = fromDir * 12;
    velY = -38;
    damage = 30;
    color = '#f97316';
    isHeavy = true;
  } else if (reactionType === 'dragon2_fireball') {
    velX = fromDir * 26;
    velY = -6;
    damage = 26;
    color = '#f97316';
    isHeavy = true;
  } else if (reactionType === 'dragon2_breath_tick') {
    velX = fromDir * 3;
    velY = -1;
    damage = 22;
    color = '#fbbf24';
    isHeavy = false;
  } else if (reactionType === 'dragon2_breath_finish') {
    velX = fromDir * 48;
    velY = -18;
    damage = 54;
    color = '#ef4444';
    isHeavy = true;
  } else if (reactionType === 'dragon2_dive_slash') {
    velX = fromDir * 2;
    velY = -2;
    damage = 28;
    color = '#f97316';
    isHeavy = true;
  } else if (reactionType === 'dragon2_dive_finish') {
    velX = fromDir * 52;
    velY = -24;
    damage = 92;
    color = '#ef4444';
    isHeavy = true;
  } else if (reactionType === 'dragon2_meteor_hit') {
    velX = fromDir * 3;
    velY = -3;
    damage = 18;
    color = '#fbbf24';
    isHeavy = true;
  } else if (reactionType === 'dragon2_meteor_finish') {
    velX = fromDir * 56;
    velY = -26;
    damage = 85;
    color = '#fef08a';
    isHeavy = true;
  } else if (reactionType === 'lightning2_jab_1') {
    velX = fromDir * 4.5;
    velY = -1;
    damage = 11;
    color = '#38bdf8';
    isHeavy = false;
  } else if (reactionType === 'lightning2_bolt_2') {
    velX = fromDir * 7;
    velY = -2;
    damage = 14;
    color = '#7dd3fc';
    isHeavy = false;
  } else if (reactionType === 'lightning2_spin_3') {
    velX = fromDir * 12;
    velY = -4;
    damage = 16;
    color = '#facc15';
    isHeavy = true;
  } else if (reactionType === 'lightning2_kick_4') {
    velX = fromDir * 16;
    velY = -6;
    damage = 20;
    color = '#38bdf8';
    isHeavy = true;
  } else if (reactionType === 'lightning2_palm_5') {
    velX = fromDir * 48;
    velY = -16;
    damage = 32;
    color = '#facc15';
    isHeavy = true;
  } else if (reactionType === 'lightning2_uppercut') {
    velX = fromDir * 10;
    velY = -37;
    damage = 30;
    color = '#38bdf8';
    isHeavy = true;
  } else if (reactionType === 'lightning2_orb') {
    velX = fromDir * 26;
    velY = -8;
    damage = 26;
    color = '#38bdf8';
    isHeavy = true;
  } else if (reactionType === 'lightning2_omega_tick') {
    velX = fromDir * 8;
    velY = -4;
    damage = 35;
    color = '#7dd3fc';
    isHeavy = true;
  } else if (reactionType === 'lightning2_omega_finish') {
    velX = fromDir * 58;
    velY = -22;
    damage = 95;
    color = '#facc15';
    isHeavy = true;
  } else if (reactionType === 'lightning2_slash_tick') {
    velX = fromDir * 3;
    velY = -3;
    damage = 15;
    color = '#38bdf8';
    isHeavy = false;
  } else if (reactionType === 'lightning2_colossus_slam') {
    velX = fromDir * 48;
    velY = -28;
    damage = 95;
    color = '#facc15';
    isHeavy = true;
  } else if (reactionType === 'lightning2_spear_hit') {
    velX = fromDir * 4;
    velY = -5;
    damage = 20;
    color = '#7dd3fc';
    isHeavy = true;
  } else if (reactionType === 'lightning2_singularity_nova') {
    velX = fromDir * 60;
    velY = -26;
    damage = 105;
    color = '#ffffff';
    isHeavy = true;
  } else if (reactionType === 'white2_jab_1') {
    velX = fromDir * 2.5;
    velY = 0;
    damage = 12;
    color = '#ffffff';
    isHeavy = false;
  } else if (reactionType === 'white2_cross_2') {
    velX = fromDir * 2.5;
    velY = 0;
    damage = 14;
    color = '#fef08a';
    isHeavy = false;
  } else if (reactionType === 'white2_backfist_3') {
    velX = fromDir * 3;
    velY = -1;
    damage = 16;
    color = '#fbbf24';
    isHeavy = false;
  } else if (reactionType === 'white2_knee_4') {
    velX = fromDir * 3.5;
    velY = -2;
    damage = 18;
    color = '#f59e0b';
    isHeavy = true;
  } else if (reactionType === 'white2_rising_5') {
    velX = fromDir * 2;
    velY = -14;
    damage = 20;
    color = '#fef08a';
    isHeavy = true;
  } else if (reactionType === 'white2_reset_palm_6') {
    velX = -fromDir * 9;
    velY = -10;
    damage = 26;
    color = '#ffffff';
    isHeavy = true;
  } else if (reactionType === 'white2_uppercut') {
    velX = fromDir * 3;
    velY = -28;
    damage = 24;
    color = '#fbbf24';
    isHeavy = true;
  } else if (reactionType === 'white2_ground_bounce') {
    velX = fromDir * 1.5;
    velY = -22;
    damage = 26;
    color = '#f59e0b';
    isHeavy = true;
  } else if (reactionType === 'white2_vacuum_hook') {
    velX = -fromDir * 24;
    velY = -6;
    damage = 20;
    color = '#ffffff';
    isHeavy = true;
  } else if (reactionType === 'white2_flow_tap') {
    velX = fromDir * 1;
    velY = -2;
    damage = 7;
    color = '#fef08a';
    isHeavy = false;
  } else if (reactionType === 'white2_ult1_tick') {
    velX = fromDir * 1.5;
    velY = -2;
    damage = 11;
    color = '#ffffff';
    isHeavy = false;
  } else if (reactionType === 'white2_ult1_crumple') {
    velX = -fromDir * 6;
    velY = -8;
    damage = 38;
    color = '#f59e0b';
    isHeavy = true;
  } else if (reactionType === 'white2_ult2_shadow') {
    velX = fromDir * 1.5;
    velY = -1;
    damage = 18;
    color = '#fef08a';
    isHeavy = true;
  } else if (reactionType === 'white2_ult2_burst') {
    velX = -fromDir * 5;
    velY = -14;
    damage = 66;
    color = '#ffffff';
    isHeavy = true;
  } else if (reactionType === 'white2_ult3_blitz') {
    velX = fromDir * 1;
    velY = -1.5;
    damage = 14;
    color = '#fef08a';
    isHeavy = true;
  } else if (reactionType === 'white2_ult3_finish') {
    velX = fromDir * 52;
    velY = -24;
    damage = 83;
    color = '#ffffff';
    isHeavy = true;
  } else if (reactionType === 'spider_jab_1') {
    velX = fromDir * 2.5;
    velY = 0;
    damage = 12;
    color = '#ef4444';
    isHeavy = false;
  } else if (reactionType === 'spider_kick_2') {
    velX = fromDir * 3;
    velY = -1;
    damage = 14;
    color = '#38bdf8';
    isHeavy = false;
  } else if (reactionType === 'spider_web_3') {
    velX = -fromDir * 5;
    velY = -1.5;
    damage = 15;
    color = '#f8fafc';
    isHeavy = false;
  } else if (reactionType === 'spider_flip_4') {
    velX = fromDir * 3.5;
    velY = -3;
    damage = 17;
    color = '#2563eb';
    isHeavy = true;
  } else if (reactionType === 'spider_upper_5') {
    velX = fromDir * 2.5;
    velY = -12;
    damage = 19;
    color = '#ef4444';
    isHeavy = true;
  } else if (reactionType === 'spider_slam_6') {
    velX = -fromDir * 7;
    velY = -14;
    damage = 25;
    color = '#38bdf8';
    isHeavy = true;
  } else if (reactionType === 'spider_web_snare') {
    velX = -fromDir * 28;
    velY = -7;
    damage = 22;
    color = '#e0f2fe';
    isHeavy = true;
  } else if (reactionType === 'spider_uppercut') {
    velX = fromDir * 4;
    velY = -30;
    damage = 26;
    color = '#38bdf8';
    isHeavy = true;
  } else if (reactionType === 'spider_ult1_tick') {
    velX = fromDir * 1.5;
    velY = -2;
    damage = 13;
    color = '#f8fafc';
    isHeavy = false;
  } else if (reactionType === 'spider_ult1_burst') {
    velX = -fromDir * 4;
    velY = -8;
    damage = 46;
    color = '#38bdf8';
    isHeavy = true;
  } else if (reactionType === 'spider_ult2_waldo') {
    velX = fromDir * 2;
    velY = -2.5;
    damage = 16;
    color = '#fbbf24';
    isHeavy = true;
  } else if (reactionType === 'spider_ult2_slam') {
    velX = fromDir * 36;
    velY = -20;
    damage = 56;
    color = '#f59e0b';
    isHeavy = true;
  } else if (reactionType === 'spider_ult3_hit') {
    velX = fromDir * 2;
    velY = -10;
    damage = 35;
    color = '#ef4444';
    isHeavy = true;
  } else if (reactionType === 'spider_ult3_crash') {
    velX = fromDir * 48;
    velY = -26;
    damage = 150;
    color = '#38bdf8';
    isHeavy = true;
  } else if (reactionType === 'spider_ult4_tendril') {
    velX = fromDir * 1.5;
    velY = -2;
    damage = 15;
    color = '#c084fc';
    isHeavy = true;
  } else if (reactionType === 'spider_ult4_nova') {
    velX = fromDir * 60;
    velY = -28;
    damage = 90;
    color = '#9333ea';
    isHeavy = true;
  } else if (reactionType === 'bg2_slap_1') {
    velX = fromDir * 2.5;
    velY = 0;
    damage = 8;
    color = '#f472b6';
    isHeavy = false;
  } else if (reactionType === 'bg2_pop_2') {
    velX = fromDir * 2.5;
    velY = -1;
    damage = 10;
    color = '#38bdf8';
    isHeavy = false;
  } else if (reactionType === 'bg2_taunt_stun_3') {
    velX = fromDir * 3;
    velY = -1;
    damage = 12;
    color = '#f43f5e';
    isHeavy = false;
  } else if (reactionType === 'bg2_upper_4') {
    velX = fromDir * 4;
    velY = -4;
    damage = 15;
    color = '#ec4899';
    isHeavy = true;
  } else if (reactionType === 'bg2_sticky_5') {
    velX = fromDir * 22;
    velY = -6;
    damage = 21;
    color = '#38bdf8';
    isHeavy = true;
  } else if (reactionType === 'bg2_trap_bubble') {
    velX = -fromDir * 12;
    velY = -4;
    damage = 18;
    color = '#f43f5e';
    isHeavy = true;
  } else if (reactionType === 'bg2_floor_trap') {
    velX = 0;
    velY = -2;
    damage = 10;
    color = '#ec4899';
    isHeavy = false;
  } else if (reactionType === 'bg2_uppercut') {
    velX = fromDir * 5;
    velY = -30;
    damage = 22;
    color = '#f472b6';
    isHeavy = true;
  } else if (reactionType === 'bg2_ult1_tick') {
    velX = fromDir * 1.5;
    velY = -1.5;
    damage = 11;
    color = '#38bdf8';
    isHeavy = false;
  } else if (reactionType === 'bg2_ult1_pop') {
    velX = fromDir * 28;
    velY = -18;
    damage = 49;
    color = '#f43f5e';
    isHeavy = true;
  } else if (reactionType === 'bg2_ult2_gumball') {
    velX = fromDir * 2;
    velY = -2;
    damage = 10;
    color = '#f472b6';
    isHeavy = false;
  } else if (reactionType === 'bg2_ult2_slam') {
    velX = fromDir * 34;
    velY = -18;
    damage = 48;
    color = '#ec4899';
    isHeavy = true;
  } else if (reactionType === 'bg2_ult3_bounce') {
    velX = fromDir * 3;
    velY = -3;
    damage = 12;
    color = '#38bdf8';
    isHeavy = false;
  } else if (reactionType === 'bg2_ult3_detonate') {
    velX = fromDir * 44;
    velY = -22;
    damage = 88;
    color = '#f43f5e';
    isHeavy = true;
  } else if (reactionType === 'crag_punch_1') {
    velX = fromDir * 10;
    velY = 0;
    damage = 34;
    color = '#22d3ee';
    isHeavy = true;
  } else if (reactionType === 'crag_punch_2') {
    velX = fromDir * 16;
    velY = -3;
    damage = 44;
    color = '#f97316';
    isHeavy = true;
  } else if (reactionType === 'crag_punch_3') {
    velX = fromDir * 48;
    velY = -10;
    damage = 62;
    color = '#fb923c';
    isHeavy = true;
  } else if (reactionType === 'crag_boulder_shot') {
    velX = fromDir * 30;
    velY = -8;
    damage = 36;
    color = '#22d3ee';
    isHeavy = true;
  } else if (reactionType === 'crag_stomp_uppercut') {
    velX = fromDir * 10;
    velY = -34;
    damage = 48;
    color = '#f97316';
    isHeavy = true;
  } else if (reactionType === 'crag_ult1_haymaker') {
    velX = fromDir * 56;
    velY = -16;
    damage = 165;
    color = '#22d3ee';
    isHeavy = true;
  } else if (reactionType === 'crag_ult2_quake_tick') {
    velX = fromDir * 4;
    velY = -12;
    damage = 45;
    color = '#f97316';
    isHeavy = true;
  } else if (reactionType === 'crag_ult2_quake_finish') {
    velX = fromDir * 46;
    velY = -22;
    damage = 85;
    color = '#22d3ee';
    isHeavy = true;
  } else if (reactionType === 'crag_ult3_monolith_hit') {
    velX = fromDir * 4;
    velY = -20;
    damage = 65;
    color = '#22d3ee';
    isHeavy = true;
  } else if (reactionType === 'crag_ult3_monolith_slam') {
    velX = fromDir * 58;
    velY = -28;
    damage = 150;
    color = '#f97316';
    isHeavy = true;
  } else if (reactionType === 'crag_ult4_pillar_trap') {
    velX = fromDir * 2;
    velY = -24;
    damage = 55;
    color = '#22d3ee';
    isHeavy = true;
  } else if (reactionType === 'crag_ult4_titan_crush') {
    velX = fromDir * 4;
    velY = -14;
    damage = 65;
    color = '#38bdf8';
    isHeavy = true;
  } else if (reactionType === 'crag_ult4_meteor_slam') {
    velX = fromDir * 64;
    velY = -32;
    damage = 120;
    color = '#f97316';
    isHeavy = true;
  } else if (reactionType === 'boxer_heavy_1') {
    velX = fromDir * 8;
    velY = 0;
    damage = 22;
    color = '#ef4444';
    isHeavy = true;
  } else if (reactionType === 'boxer_heavy_2') {
    velX = fromDir * 12;
    velY = -2;
    damage = 26;
    color = '#f97316';
    isHeavy = true;
  } else if (reactionType === 'boxer_heavy_3') {
    velX = fromDir * 16;
    velY = -4;
    damage = 30;
    color = '#fbbf24';
    isHeavy = true;
  } else if (reactionType === 'boxer_haymaker_4') {
    velX = fromDir * 44;
    velY = -10;
    damage = 38;
    color = '#ef4444';
    isHeavy = true;
  } else if (reactionType === 'boxer_madness_heavy_1') {
    velX = fromDir * 10;
    velY = -2;
    damage = 32;
    color = '#fde047';
    isHeavy = true;
  } else if (reactionType === 'boxer_madness_heavy_2') {
    velX = fromDir * 15;
    velY = -4;
    damage = 38;
    color = '#f97316';
    isHeavy = true;
  } else if (reactionType === 'boxer_madness_heavy_3') {
    velX = fromDir * 20;
    velY = -6;
    damage = 44;
    color = '#fbbf24';
    isHeavy = true;
  } else if (reactionType === 'boxer_madness_haymaker_4') {
    velX = fromDir * 54;
    velY = -14;
    damage = 56;
    color = '#fde047';
    isHeavy = true;
  } else if (reactionType === 'boxer_uppercut') {
    velX = fromDir * 10;
    velY = -36;
    damage = 32;
    color = '#fbbf24';
    isHeavy = true;
  } else if (reactionType === 'boxer_madness_uppercut') {
    velX = fromDir * 12;
    velY = -40;
    damage = 46;
    color = '#fde047';
    isHeavy = true;
  } else if (reactionType === 'boxer_air_cannon') {
    velX = fromDir * 28;
    velY = -6;
    damage = 26;
    color = '#f97316';
    isHeavy = true;
  } else if (reactionType === 'boxer_madness_wave') {
    velX = fromDir * 32;
    velY = -8;
    damage = 34;
    color = '#fde047';
    isHeavy = true;
  } else if (reactionType === 'boxer_ult1_combo') {
    velX = fromDir * 3;
    velY = -1;
    damage = 14;
    color = '#ef4444';
    isHeavy = true;
  } else if (reactionType === 'boxer_ult1_uppercut') {
    velX = fromDir * 6;
    velY = -30;
    damage = 28;
    color = '#fbbf24';
    isHeavy = true;
  } else if (reactionType === 'boxer_ult1_slam') {
    velX = fromDir * 4;
    velY = 26;
    damage = 34;
    color = '#f97316';
    isHeavy = true;
  } else if (reactionType === 'boxer_ult1_wallthrow') {
    velX = fromDir * 56;
    velY = -8;
    damage = 58;
    color = '#ef4444';
    isHeavy = true;
  } else if (reactionType === 'boxer_ult2_bat_hit') {
    velX = fromDir * 5;
    velY = -3;
    damage = 20;
    color = '#f97316';
    isHeavy = true;
  } else if (reactionType === 'boxer_ult2_homerun') {
    velX = fromDir * 60;
    velY = -20;
    damage = 70;
    color = '#fde047';
    isHeavy = true;
  } else if (reactionType === 'boxer_ult3_burst') {
    velX = fromDir * 24;
    velY = -16;
    damage = 45;
    color = '#fde047';
    isHeavy = true;
  } else if (reactionType === 'mecca_fist_1') {
    velX = fromDir * 4;
    velY = 0;
    damage = 14;
    color = '#22d3ee';
    isHeavy = false;
  } else if (reactionType === 'mecca_kick_2') {
    velX = fromDir * 5;
    velY = -3;
    damage = 17;
    color = '#a855f7';
    isHeavy = false;
  } else if (reactionType === 'mecca_headbutt_3') {
    velX = fromDir * 6;
    velY = -5;
    damage = 20;
    color = '#22d3ee';
    isHeavy = true;
  } else if (reactionType === 'mecca_torso_4') {
    velX = -fromDir * 9;
    velY = -4;
    damage = 22;
    color = '#e879f9';
    isHeavy = true;
  } else if (reactionType === 'mecca_reassembly_5') {
    velX = fromDir * 44;
    velY = -12;
    damage = 29;
    color = '#22d3ee';
    isHeavy = true;
  } else if (reactionType === 'mecca_uppercut') {
    velX = fromDir * 5;
    velY = -32;
    damage = 28;
    color = '#22d3ee';
    isHeavy = true;
  } else if (reactionType === 'mecca_boomerang_far') {
    velX = fromDir * 16;
    velY = -6;
    damage = 24;
    color = '#a855f7';
    isHeavy = true;
  } else if (reactionType === 'mecca_trap_snare') {
    velX = fromDir * 2;
    velY = -22;
    damage = 22;
    color = '#e879f9';
    isHeavy = true;
  } else if (reactionType === 'mecca_ult1_tick') {
    velX = fromDir * 2;
    velY = -2;
    damage = 16;
    color = '#22d3ee';
    isHeavy = true;
  } else if (reactionType === 'mecca_ult1_slam') {
    velX = fromDir * 44;
    velY = -18;
    damage = 49;
    color = '#a855f7';
    isHeavy = true;
  } else if (reactionType === 'mecca_ult2_laser') {
    velX = fromDir * 2;
    velY = -4;
    damage = 24;
    color = '#22d3ee';
    isHeavy = true;
  } else if (reactionType === 'mecca_ult2_decoy_blast') {
    velX = fromDir * 48;
    velY = -22;
    damage = 86;
    color = '#e879f9';
    isHeavy = true;
  } else if (reactionType === 'mecca_ult3_beam_tick') {
    velX = fromDir * 4;
    velY = -2;
    damage = 25;
    color = '#22d3ee';
    isHeavy = true;
  } else if (reactionType === 'mecca_ult3_cannon_blast') {
    velX = fromDir * 56;
    velY = -24;
    damage = 100;
    color = '#a855f7';
    isHeavy = true;
  } else if (reactionType === 'mecca_ult4_slice') {
    velX = -fromDir * 5;
    velY = -6;
    damage = 22;
    color = '#22d3ee';
    isHeavy = true;
  } else if (reactionType === 'mecca_ult4_reassembly') {
    velX = fromDir * 60;
    velY = -28;
    damage = 95;
    color = '#e879f9';
    isHeavy = true;
  } else if (reactionType === 'tentacle_lash_1') {
    velX = fromDir * 3;
    velY = 0;
    damage = 7;
    color = '#10b981';
    isHeavy = false;
  } else if (reactionType === 'tentacle_flurry_2') {
    velX = fromDir * 2.5;
    velY = -1.5;
    damage = 6;
    color = '#c084fc';
    isHeavy = false;
  } else if (reactionType === 'tentacle_erupt_3') {
    velX = fromDir * 4;
    velY = -6;
    damage = 10;
    color = '#10b981';
    isHeavy = true;
  } else if (reactionType === 'tentacle_squeeze_4') {
    velX = -fromDir * 10;
    velY = -4;
    damage = 22;
    color = '#c084fc';
    isHeavy = true;
  } else if (reactionType === 'tentacle_catapult_5') {
    velX = fromDir * 46;
    velY = -14;
    damage = 30;
    color = '#34d399';
    isHeavy = true;
  } else if (reactionType === 'tentacle_uppercut') {
    velX = fromDir * 4;
    velY = -19;
    damage = 14;
    color = '#34d399';
    isHeavy = true;
  } else if (reactionType === 'tentacle_far_spear') {
    velX = fromDir * 6;
    velY = -8;
    damage = 9;
    color = '#10b981';
    isHeavy = true;
  } else if (reactionType === 'tentacle_slime_snare') {
    velX = fromDir * 2;
    velY = -22;
    damage = 24;
    color = '#c084fc';
    isHeavy = true;
  } else if (reactionType === 'tentacle_ult1_tick') {
    velX = fromDir * 2;
    velY = -2;
    damage = 15;
    color = '#10b981';
    isHeavy = true;
  } else if (reactionType === 'tentacle_ult1_finisher') {
    velX = fromDir * 46;
    velY = -18;
    damage = 50;
    color = '#c084fc';
    isHeavy = true;
  } else if (reactionType === 'tentacle_ult2_whip') {
    velX = fromDir * 8;
    velY = -14;
    damage = 22;
    color = '#34d399';
    isHeavy = true;
  } else if (reactionType === 'tentacle_ult2_slam') {
    velX = fromDir * 56;
    velY = -20;
    damage = 80;
    color = '#c084fc';
    isHeavy = true;
  } else if (reactionType === 'tentacle_ult3_forest') {
    velX = fromDir * 5;
    velY = -14;
    damage = 30;
    color = '#10b981';
    isHeavy = true;
  } else if (reactionType === 'tentacle_ult4_cage') {
    velX = -fromDir * 3;
    velY = -5;
    damage = 20;
    color = '#c084fc';
    isHeavy = true;
  } else if (reactionType === 'tentacle_ult4_crush') {
    velX = fromDir * 60;
    velY = -26;
    damage = 90;
    color = '#34d399';
    isHeavy = true;
  } else if (reactionType === 'tentacle2_slash_1') {
    velX = fromDir * 3;
    velY = 0;
    damage = 8;
    color = '#dc2626';
    isHeavy = false;
  } else if (reactionType === 'tentacle2_flurry_2') {
    velX = fromDir * 2.5;
    velY = -1.5;
    damage = 7;
    color = '#fbbf24';
    isHeavy = false;
  } else if (reactionType === 'tentacle2_spike_3') {
    velX = fromDir * 4.5;
    velY = -6;
    damage = 11;
    color = '#ef4444';
    isHeavy = true;
  } else if (reactionType === 'tentacle2_web_pull_4') {
    velX = -fromDir * 11;
    velY = -4;
    damage = 24;
    color = '#fbbf24';
    isHeavy = true;
  } else if (reactionType === 'tentacle2_six_slam_5') {
    velX = fromDir * 48;
    velY = -15;
    damage = 32;
    color = '#dc2626';
    isHeavy = true;
  } else if (reactionType === 'tentacle2_uppercut') {
    velX = fromDir * 4;
    velY = -20;
    damage = 15;
    color = '#fbbf24';
    isHeavy = true;
  } else if (reactionType === 'tentacle2_far_snare') {
    velX = -fromDir * 7;
    velY = -8;
    damage = 10;
    color = '#ef4444';
    isHeavy = true;
  } else if (reactionType === 'tentacle2_web_trap') {
    velX = fromDir * 2;
    velY = -23;
    damage = 26;
    color = '#fbbf24';
    isHeavy = true;
  } else if (reactionType === 'tentacle2_ai_missile') {
    velX = fromDir * 4.5;
    velY = -5.5;
    damage = 12;
    color = '#38bdf8';
    isHeavy = false;
  } else if (reactionType === 'tentacle2_billy_smash') {
    velX = fromDir * 4;
    velY = 16;
    damage = 65;
    color = '#dc2626';
    isHeavy = true;
  } else if (reactionType === 'tentacle2_billy_slice') {
    velX = fromDir * 1.5;
    velY = -1;
    damage = 24;
    color = '#fbbf24';
    isHeavy = true;
  } else if (reactionType === 'tentacle2_billy_finisher') {
    velX = fromDir * 48;
    velY = -20;
    damage = 49;
    color = '#fde047';
    isHeavy = true;
  } else if (reactionType === 'tentacle2_star_uppercut') {
    velX = fromDir * 3;
    velY = -24;
    damage = 35;
    color = '#fbbf24';
    isHeavy = true;
  } else if (reactionType === 'tentacle2_star_slam') {
    velX = fromDir * 4;
    velY = 18;
    damage = 55;
    color = '#ef4444';
    isHeavy = true;
  } else if (reactionType === 'tentacle2_star_squish') {
    velX = fromDir * 2;
    velY = 12;
    damage = 75;
    color = '#fde047';
    isHeavy = true;
  } else if (reactionType === 'tentacle2_star_nova') {
    velX = fromDir * 52;
    velY = -22;
    damage = 50;
    color = '#38bdf8';
    isHeavy = true;
  } else if (reactionType === 'tentacle2_web_zip') {
    velX = fromDir * 3;
    velY = -3;
    damage = 24;
    color = '#fbbf24';
    isHeavy = true;
  } else if (reactionType === 'tentacle2_web_burst') {
    velX = fromDir * 52;
    velY = -20;
    damage = 85;
    color = '#ef4444';
    isHeavy = true;
  } else if (reactionType === 'tentacle2_orbital_tick') {
    velX = fromDir * 2;
    velY = -14;
    damage = 25;
    color = '#fbbf24';
    isHeavy = true;
  } else if (reactionType === 'tentacle2_orbital_slam') {
    velX = fromDir * 56;
    velY = -24;
    damage = 145;
    color = '#dc2626';
    isHeavy = true;
  } else if (reactionType === 'tentacle2_swarm_tick') {
    velX = -fromDir * 2;
    velY = -4;
    damage = 25;
    color = '#fbbf24';
    isHeavy = true;
  } else if (reactionType === 'tentacle2_swarm_crush') {
    velX = fromDir * 62;
    velY = -28;
    damage = 100;
    color = '#fde047';
    isHeavy = true;
  } else if (reactionType === 'warrior_jab_1') {
    velX = fromDir * 2.5;
    damage = 14;
    color = '#cbd5e1';
    isHeavy = false;
  } else if (reactionType === 'warrior_hook_2') {
    velX = fromDir * 3.5;
    damage = 16;
    color = '#cbd5e1';
    isHeavy = false;
  } else if (reactionType === 'warrior_knee_3') {
    velX = fromDir * 3;
    velY = -4;
    damage = 18;
    color = '#cbd5e1';
    isHeavy = false;
  } else if (reactionType === 'warrior_elbow_4') {
    velX = fromDir * 4;
    damage = 22;
    color = '#94a3b8';
    isHeavy = true;
  } else if (reactionType === 'warrior_slam_5') {
    velX = fromDir * 6;
    velY = -16;
    damage = 24;
    color = '#94a3b8';
    isHeavy = true;
  } else if (reactionType === 'warrior_breaker_6') {
    velX = fromDir * 38;
    velY = -16;
    damage = 34;
    color = '#cbd5e1';
    isHeavy = true;
  } else if (reactionType === 'warrior_tackle') {
    velX = fromDir * 3;
    velY = -4;
    damage = 24;
    color = '#cbd5e1';
    isHeavy = true;
  } else if (reactionType === 'warrior_uppercut') {
    velX = fromDir * 5;
    velY = -24;
    damage = 30;
    color = '#cbd5e1';
    isHeavy = true;
  } else if (reactionType === 'warrior_bounce_slam') {
    velX = fromDir * 3.5;
    velY = -22;
    damage = 26;
    color = '#94a3b8';
    isHeavy = true;
  } else if (reactionType === 'warrior_ult1_suplex') {
    velX = -fromDir * 9;
    velY = -12;
    damage = 52;
    color = '#cbd5e1';
    isHeavy = true;
  } else if (reactionType === 'warrior_ult1_pound') {
    velX = fromDir * 2.5;
    velY = -4;
    damage = 24;
    color = '#94a3b8';
    isHeavy = true;
  } else if (reactionType === 'warrior_ult1_finish') {
    velX = fromDir * 52;
    velY = -24;
    damage = 46;
    color = '#cbd5e1';
    isHeavy = true;
  } else if (reactionType === 'warrior_ult2_strike') {
    velX = fromDir * 4.5;
    velY = -3;
    damage = 20;
    color = '#cbd5e1';
    isHeavy = true;
  } else if (reactionType === 'warrior_ult2_finish') {
    velX = fromDir * 42;
    velY = -20;
    damage = 50;
    color = '#94a3b8';
    isHeavy = true;
  } else if (reactionType === 'warrior_ult3_knee') {
    velX = fromDir * 3;
    velY = -9;
    damage = 42;
    color = '#cbd5e1';
    isHeavy = true;
  } else if (reactionType === 'warrior_ult3_slam') {
    velX = fromDir * 3.5;
    velY = -18;
    damage = 74;
    color = '#94a3b8';
    isHeavy = true;
  } else if (reactionType === 'warrior_ult3_crush') {
    velX = fromDir * 60;
    velY = -26;
    damage = 84;
    color = '#cbd5e1';
    isHeavy = true;
  } else if (reactionType === 'warrior_ult4_sky_slam') {
    velX = fromDir * 3;
    velY = -4;
    damage = 90;
    color = '#cbd5e1';
    isHeavy = true;
  } else if (reactionType === 'warrior_ult4_air_punch') {
    velX = fromDir * 2;
    velY = -2;
    damage = 35;
    color = '#94a3b8';
    isHeavy = true;
  } else if (reactionType === 'warrior_ult4_air_grab') {
    velX = fromDir * 1.5;
    velY = -3;
    damage = 50;
    color = '#cbd5e1';
    isHeavy = true;
  } else if (reactionType === 'warrior_ult4_final_slam') {
    velX = fromDir * 64;
    velY = -28;
    damage = 150;
    color = '#cbd5e1';
    isHeavy = true;
  } else if (reactionType === 'gungirl_cqc_1') {
    velX = fromDir * 3;
    damage = 11;
    color = '#cbd5e1';
    isHeavy = false;
  } else if (reactionType === 'gungirl_cqc_2') {
    velX = fromDir * 4;
    damage = 13;
    color = '#cbd5e1';
    isHeavy = false;
  } else if (reactionType === 'gungirl_cqc_3') {
    velX = fromDir * 5;
    velY = -4;
    damage = 15;
    color = '#94a3b8';
    isHeavy = true;
  } else if (reactionType === 'gungirl_cqc_4') {
    velX = fromDir * 7;
    velY = -8;
    damage = 18;
    color = '#94a3b8';
    isHeavy = true;
  } else if (reactionType === 'gungirl_cqc_5') {
    velX = fromDir * 38;
    velY = -12;
    damage = 28;
    color = '#cbd5e1';
    isHeavy = true;
  } else if (reactionType === 'gungirl_uppercut') {
    velX = fromDir * 6;
    velY = -25;
    damage = 24;
    color = '#cbd5e1';
    isHeavy = true;
  } else if (reactionType === 'gungirl_pistol_shot') {
    velX = fromDir * 4.5;
    damage = 12;
    color = '#94a3b8';
    isHeavy = false;
  } else if (reactionType === 'gungirl_ak_round') {
    velX = fromDir * 3.5;
    damage = 10;
    color = '#94a3b8';
    isHeavy = false;
  } else if (reactionType === 'gungirl_rpg_blast') {
    velX = fromDir * 34;
    velY = -18;
    damage = 38;
    color = '#cbd5e1';
    isHeavy = true;
  } else if (reactionType === 'gungirl_ult1_shot') {
    velX = fromDir * 2.5;
    damage = 14;
    color = '#94a3b8';
    isHeavy = false;
  } else if (reactionType === 'gungirl_ult1_finish') {
    velX = fromDir * 44;
    velY = -16;
    damage = 50;
    color = '#cbd5e1';
    isHeavy = true;
  } else if (reactionType === 'gungirl_ult2_round') {
    velX = fromDir * 2.8;
    damage = 11;
    color = '#94a3b8';
    isHeavy = false;
  } else if (reactionType === 'gungirl_ult2_finish') {
    velX = fromDir * 48;
    velY = -18;
    damage = 47;
    color = '#cbd5e1';
    isHeavy = true;
  } else if (reactionType === 'gungirl_ult3_rocket') {
    velX = fromDir * 30;
    velY = -16;
    damage = 58;
    color = '#cbd5e1';
    isHeavy = true;
  } else if (reactionType === 'gungirl_ult4_shell') {
    velX = fromDir * 4;
    velY = -5;
    damage = 26;
    color = '#94a3b8';
    isHeavy = true;
  } else if (reactionType === 'gungirl_ult4_finish') {
    velX = fromDir * 46;
    velY = -22;
    damage = 56;
    color = '#cbd5e1';
    isHeavy = true;
  } else if (reactionType === 'gungirl_ult5_nuke') {
    velX = fromDir * 60;
    velY = -28;
    damage = 215;
    color = '#cbd5e1';
    isHeavy = true;
  } else if (reactionType === 'monkey_hit_1') {
    velX = fromDir * 4;
    velY = 0;
    damage = 14;
    color = '#fbbf24';
    isHeavy = false;
  } else if (reactionType === 'monkey_hit_2') {
    velX = fromDir * 5;
    velY = -3;
    damage = 18;
    color = '#ef4444';
    isHeavy = false;
  } else if (reactionType === 'monkey_hit_3') {
    velX = fromDir * 8;
    velY = -5;
    damage = 24;
    color = '#fde047';
    isHeavy = true;
  } else if (reactionType === 'monkey_hit_4') {
    velX = fromDir * 42;
    velY = -12;
    damage = 34;
    color = '#f59e0b';
    isHeavy = true;
  } else if (reactionType === 'monkey_uppercut') {
    velX = fromDir * 8;
    velY = -34;
    damage = 28;
    color = '#fbbf24';
    isHeavy = true;
  } else if (reactionType === 'monkey_far_toss') {
    velX = fromDir * 20;
    velY = -7;
    damage = 28;
    color = '#fbbf24';
    isHeavy = true;
  } else if (reactionType === 'monkey_ult1_kick') {
    velX = fromDir * 3;
    velY = -4;
    damage = 40;
    color = '#ef4444';
    isHeavy = true;
  } else if (reactionType === 'monkey_ult1_catch_slam') {
    velX = fromDir * 46;
    velY = -20;
    damage = 95;
    color = '#fde047';
    isHeavy = true;
  } else if (reactionType === 'monkey_ult2_pillar') {
    velX = fromDir * 6;
    velY = -12;
    damage = 42;
    color = '#fbbf24';
    isHeavy = true;
  } else if (reactionType === 'monkey_ult2_smash') {
    velX = fromDir * 56;
    velY = -22;
    damage = 111;
    color = '#ef4444';
    isHeavy = true;
  } else if (reactionType === 'monkey_ult3_cleave') {
    velX = fromDir * 4;
    velY = -6;
    damage = 42;
    color = '#fbbf24';
    isHeavy = true;
  } else if (reactionType === 'monkey_ult3_cataclysm') {
    velX = fromDir * 60;
    velY = -28;
    damage = 104;
    color = '#fde047';
    isHeavy = true;
  } else if (reactionType === 'monkeyking2_acro_1') {
    velX = fromDir * 5;
    velY = -2;
    damage = 15;
    color = '#facc15';
    isHeavy = false;
  } else if (reactionType === 'monkeyking2_acro_2') {
    velX = fromDir * 6;
    velY = -4;
    damage = 18;
    color = '#fde047';
    isHeavy = false;
  } else if (reactionType === 'monkeyking2_acro_3') {
    velX = fromDir * 7;
    velY = -7;
    damage = 21;
    color = '#fbbf24';
    isHeavy = true;
  } else if (reactionType === 'monkeyking2_acro_4') {
    velX = fromDir * 8;
    velY = -9;
    damage = 25;
    color = '#f97316';
    isHeavy = true;
  } else if (reactionType === 'monkeyking2_acro_5') {
    velX = fromDir * 12;
    velY = -12;
    damage = 28;
    color = '#ef4444';
    isHeavy = true;
  } else if (reactionType === 'monkeyking2_acro_6') {
    velX = fromDir * 48;
    velY = -16;
    damage = 38;
    color = '#fef08a';
    isHeavy = true;
  } else if (reactionType === 'monkeyking2_uppercut') {
    velX = fromDir * 9;
    velY = -36;
    damage = 32;
    color = '#fde047';
    isHeavy = true;
  } else if (reactionType === 'monkeyking2_far_lance') {
    velX = fromDir * 24;
    velY = -8;
    damage = 28;
    color = '#fbbf24';
    isHeavy = true;
  } else if (reactionType === 'monkeyking2_acro_dive') {
    velX = fromDir * 10;
    velY = -22;
    damage = 34;
    color = '#f59e0b';
    isHeavy = true;
  } else if (reactionType === 'monkeyking2_transform_burst') {
    velX = fromDir * 30;
    velY = -14;
    damage = 18;
    color = '#fef08a';
    isHeavy = true;
  } else if (reactionType === 'monkeyking2_ult1_tick') {
    velX = fromDir * 3;
    velY = -6;
    damage = 28;
    color = '#fde047';
    isHeavy = true;
  } else if (reactionType === 'monkeyking2_ult1_slam') {
    velX = fromDir * 52;
    velY = -20;
    damage = 83;
    color = '#f97316';
    isHeavy = true;
  } else if (reactionType === 'monkeyking2_ult2_clone') {
    velX = fromDir * 4;
    velY = -7;
    damage = 28;
    color = '#fbbf24';
    isHeavy = true;
  } else if (reactionType === 'monkeyking2_ult2_finish') {
    velX = fromDir * 56;
    velY = -22;
    damage = 85;
    color = '#ef4444';
    isHeavy = true;
  } else if (reactionType === 'monkeyking2_ult3_cleave') {
    velX = fromDir * 5;
    velY = -8;
    damage = 45;
    color = '#fde047';
    isHeavy = true;
  } else if (reactionType === 'monkeyking2_ult3_pillar') {
    velX = fromDir * 58;
    velY = -24;
    damage = 120;
    color = '#f59e0b';
    isHeavy = true;
  } else if (reactionType === 'monkeyking2_ult4_blitz') {
    velX = fromDir * 3;
    velY = -5;
    damage = 36;
    color = '#fef08a';
    isHeavy = true;
  } else if (reactionType === 'monkeyking2_ult4_detonate') {
    velX = fromDir * 60;
    velY = -26;
    damage = 110;
    color = '#f97316';
    isHeavy = true;
  } else if (reactionType === 'monkeyking2_ult5_tick') {
    velX = fromDir * 2;
    velY = -4;
    damage = 42;
    color = '#fde047';
    isHeavy = true;
  } else if (reactionType === 'monkeyking2_ult5_cataclysm') {
    velX = fromDir * 66;
    velY = -30;
    damage = 140;
    color = '#fffbeb';
    isHeavy = true;
  } else if (reactionType === 'lego_hit_1') {
    velX = fromDir * 4.5;
    velY = -1.5;
    damage = 24;
    color = '#facc15';
    isHeavy = true;
  } else if (reactionType === 'lego_hit_2') {
    velX = fromDir * 6.5;
    velY = -2.5;
    damage = 28;
    color = '#dc2626';
    isHeavy = true;
  } else if (reactionType === 'lego_hit_3') {
    velX = fromDir * 10;
    velY = -4;
    damage = 34;
    color = '#2563eb';
    isHeavy = true;
  } else if (reactionType === 'lego_hit_4') {
    velX = fromDir * 44;
    velY = -22;
    damage = 44;
    color = '#facc15';
    isHeavy = true;
  } else if (reactionType === 'lego_uppercut') {
    velX = fromDir * 9;
    velY = -36;
    damage = 32;
    color = '#facc15';
    isHeavy = true;
  } else if (reactionType === 'lego_ult1_hit') {
    velX = fromDir * 4;
    velY = -2.5;
    damage = 34;
    color = '#dc2626';
    isHeavy = true;
  } else if (reactionType === 'lego_ult1_finish') {
    velX = fromDir * 52;
    velY = -24;
    damage = 60;
    color = '#facc15';
    isHeavy = true;
  } else if (reactionType === 'lego_ult2_hit') {
    velX = fromDir * 3;
    velY = -2;
    damage = 38;
    color = '#2563eb';
    isHeavy = true;
  } else if (reactionType === 'lego_ult2_finish') {
    velX = fromDir * 58;
    velY = -28;
    damage = 90;
    color = '#facc15';
    isHeavy = true;
  } else if (reactionType === 'lego_ult3_hammer_shock') {
    velX = fromDir * 5;
    velY = -3;
    damage = 40;
    color = '#2563eb';
    isHeavy = true;
  } else if (reactionType === 'lego_ult3_hammer_crush') {
    velX = fromDir * 60;
    velY = -28;
    damage = 145;
    color = '#facc15';
    isHeavy = true;
  } else if (reactionType === 'lego_ult4_turret') {
    velX = fromDir * 3;
    velY = -1.5;
    damage = 24;
    color = '#dc2626';
    isHeavy = false;
  } else if (reactionType === 'lego_ult4_anvil') {
    velX = fromDir * 62;
    velY = -30;
    damage = 130;
    color = '#facc15';
    isHeavy = true;
  } else if (reactionType === 'lego2_hit_1') {
    velX = fromDir * 5;
    velY = -2;
    damage = 18;
    color = '#dc2626';
    isHeavy = false;
  } else if (reactionType === 'lego2_hit_2') {
    velX = fromDir * 7;
    velY = -3;
    damage = 21;
    color = '#2563eb';
    isHeavy = false;
  } else if (reactionType === 'lego2_hit_3') {
    velX = fromDir * 10;
    velY = -5;
    damage = 24;
    color = '#38bdf8';
    isHeavy = true;
  } else if (reactionType === 'lego2_hit_4') {
    velX = fromDir * 36;
    velY = -22;
    damage = 34;
    color = '#dc2626';
    isHeavy = true;
  } else if (reactionType === 'lego2_uppercut') {
    velX = fromDir * 8;
    velY = -35;
    damage = 28;
    color = '#38bdf8';
    isHeavy = true;
  } else if (reactionType === 'lego2_far_web') {
    velX = -fromDir * 14;
    velY = -6;
    damage = 24;
    color = '#f8fafc';
    isHeavy = false;
  } else if (reactionType === 'lego2_ult1_hit') {
    velX = fromDir * 4;
    velY = -4;
    damage = 31;
    color = '#dc2626';
    isHeavy = true;
  } else if (reactionType === 'lego2_ult1_finish') {
    velX = fromDir * 48;
    velY = -26;
    damage = 71;
    color = '#38bdf8';
    isHeavy = true;
  } else if (reactionType === 'lego2_ult2_hit') {
    velX = fromDir * 3;
    velY = -8;
    damage = 35;
    color = '#2563eb';
    isHeavy = true;
  } else if (reactionType === 'lego2_ult2_finish') {
    velX = fromDir * 54;
    velY = -28;
    damage = 130;
    color = '#dc2626';
    isHeavy = true;
  } else if (reactionType === 'lego2_ult3_shock') {
    velX = fromDir * 6;
    velY = -4;
    damage = 45;
    color = '#38bdf8';
    isHeavy = true;
  } else if (reactionType === 'lego2_ult3_launch') {
    velX = fromDir * 58;
    velY = -28;
    damage = 150;
    color = '#dc2626';
    isHeavy = true;
  } else if (reactionType === 'lego2_ult4_hit') {
    velX = fromDir * 5;
    velY = -5;
    damage = 38;
    color = '#2563eb';
    isHeavy = true;
  } else if (reactionType === 'lego2_ult4_finish') {
    velX = fromDir * 62;
    velY = -30;
    damage = 151;
    color = '#38bdf8';
    isHeavy = true;
  } else if (reactionType === 'lego3_hit_1') {
    velX = fromDir * 7;
    velY = -2;
    damage = 28;
    color = '#fde047';
    isHeavy = false;
  } else if (reactionType === 'lego3_hit_2') {
    velX = fromDir * 10;
    velY = -4;
    damage = 34;
    color = '#dc2626';
    isHeavy = true;
  } else if (reactionType === 'lego3_hit_3') {
    velX = fromDir * 15;
    velY = -8;
    damage = 44;
    color = '#2563eb';
    isHeavy = true;
  } else if (reactionType === 'lego3_hit_4') {
    velX = fromDir * 48;
    velY = -26;
    damage = 72;
    color = '#facc15';
    isHeavy = true;
  } else if (reactionType === 'lego3_uppercut') {
    velX = fromDir * 10;
    velY = -38;
    damage = 48;
    color = '#22c55e';
    isHeavy = true;
  } else if (reactionType === 'lego3_far_duck') {
    velX = fromDir * 24;
    velY = -10;
    damage = 38;
    color = '#fde047';
    isHeavy = true;
  } else if (reactionType === 'lego3_ult1_flush') {
    velX = fromDir * 4;
    velY = -6;
    damage = 55;
    color = '#38bdf8';
    isHeavy = true;
  } else if (reactionType === 'lego3_ult1_crush') {
    velX = fromDir * 52;
    velY = -26;
    damage = 130;
    color = '#facc15';
    isHeavy = true;
  } else if (reactionType === 'lego3_ult2_tick') {
    velX = fromDir * 6;
    velY = -3;
    damage = 45;
    color = '#fde047';
    isHeavy = true;
  } else if (reactionType === 'lego3_ult2_flatten') {
    velX = fromDir * 58;
    velY = -24;
    damage = 140;
    color = '#dc2626';
    isHeavy = true;
  } else if (reactionType === 'lego3_ult3_piano') {
    velX = fromDir * 5;
    velY = -8;
    damage = 110;
    color = '#f8fafc';
    isHeavy = true;
  } else if (reactionType === 'lego3_ult3_safe') {
    velX = fromDir * 56;
    velY = -28;
    damage = 200;
    color = '#facc15';
    isHeavy = true;
  } else if (reactionType === 'lego3_ult4_ram') {
    velX = fromDir * 8;
    velY = -6;
    damage = 65;
    color = '#dc2626';
    isHeavy = true;
  } else if (reactionType === 'lego3_ult4_derail') {
    velX = fromDir * 66;
    velY = -30;
    damage = 155;
    color = '#facc15';
    isHeavy = true;
  } else if (reactionType === 'lego3_ult5_barrage') {
    velX = fromDir * 4;
    velY = -10;
    damage = 75;
    color = '#22c55e';
    isHeavy = true;
  } else if (reactionType === 'lego3_ult5_obliterate') {
    velX = fromDir * 74;
    velY = -36;
    damage = 200;
    color = '#fde047';
    isHeavy = true;
  } else if (reactionType === 'gangster_hit_1') {
    velX = fromDir * 6;
    velY = 0;
    damage = 19;
    color = '#f59e0b';
    isHeavy = false;
  } else if (reactionType === 'gangster_hit_2') {
    velX = fromDir * 7;
    velY = -2;
    damage = 23;
    color = '#fbbf24';
    isHeavy = false;
  } else if (reactionType === 'gangster_hit_3') {
    velX = fromDir * 8;
    velY = -4;
    damage = 26;
    color = '#dc2626';
    isHeavy = false;
  } else if (reactionType === 'gangster_hit_4') {
    velX = fromDir * 10;
    velY = -5;
    damage = 30;
    color = '#f59e0b';
    isHeavy = true;
  } else if (reactionType === 'gangster_hit_5') {
    velX = fromDir * 52;
    velY = -22;
    damage = 42;
    color = '#dc2626';
    isHeavy = true;
  } else if (reactionType === 'gangster_uppercut') {
    velX = fromDir * 11;
    velY = -26;
    damage = 36;
    color = '#fbbf24';
    isHeavy = true;
  } else if (reactionType === 'gangster_far_tommy') {
    velX = fromDir * 16;
    velY = -7;
    damage = 28;
    color = '#f59e0b';
    isHeavy = true;
  } else if (reactionType === 'gangster_ult1_shot') {
    velX = fromDir * 5;
    velY = -3;
    damage = 35;
    color = '#f59e0b';
    isHeavy = true;
  } else if (reactionType === 'gangster_ult1_finish') {
    velX = fromDir * 56;
    velY = -26;
    damage = 70;
    color = '#dc2626';
    isHeavy = true;
  } else if (reactionType === 'gangster_ult2_hit') {
    velX = fromDir * 6;
    velY = -4;
    damage = 42;
    color = '#fbbf24';
    isHeavy = true;
  } else if (reactionType === 'gangster_ult2_finish') {
    velX = fromDir * 58;
    velY = -26;
    damage = 97;
    color = '#dc2626';
    isHeavy = true;
  } else if (reactionType === 'gangster_ult3_lock') {
    velX = fromDir * 2;
    velY = -2;
    damage = 75;
    color = '#94a3b8';
    isHeavy = true;
  } else if (reactionType === 'gangster_ult3_crush') {
    velX = fromDir * 62;
    velY = -28;
    damage = 205;
    color = '#fbbf24';
    isHeavy = true;
  } else if (reactionType === 'gangster_ult4_barrage') {
    velX = fromDir * 5;
    velY = -4;
    damage = 50;
    color = '#dc2626';
    isHeavy = true;
  } else if (reactionType === 'gangster_ult4_finish') {
    velX = fromDir * 70;
    velY = -32;
    damage = 130;
    color = '#f59e0b';
    isHeavy = true;
  } else if (reactionType === 'galaxy_hit_1') {
    velX = fromDir * 5;
    velY = 0;
    damage = 14;
    color = '#38bdf8';
    isHeavy = false;
  } else if (reactionType === 'galaxy_hit_2') {
    velX = fromDir * 5;
    velY = 0;
    damage = 17;
    color = '#a855f7';
    isHeavy = false;
  } else if (reactionType === 'galaxy_hit_3') {
    velX = fromDir * 7;
    velY = -3;
    damage = 20;
    color = '#38bdf8';
    isHeavy = false;
  } else if (reactionType === 'galaxy_hit_4') {
    velX = fromDir * 9;
    velY = -4;
    damage = 24;
    color = '#fde047';
    isHeavy = true;
  } else if (reactionType === 'galaxy_hit_5') {
    velX = fromDir * 44;
    velY = -18;
    damage = 32;
    color = '#fde047';
    isHeavy = true;
  } else if (reactionType === 'galaxy_uppercut') {
    velX = fromDir * 12;
    velY = -25;
    damage = 28;
    color = '#38bdf8';
    isHeavy = true;
  } else if (reactionType === 'galaxy_far_meteor') {
    velX = fromDir * 18;
    velY = -10;
    damage = 24;
    color = '#fde047';
    isHeavy = true;
  } else if (reactionType === 'galaxy_ult1_pulse') {
    velX = fromDir * 6;
    velY = -3;
    damage = 22;
    color = '#a855f7';
    isHeavy = true;
  } else if (reactionType === 'galaxy_ult1_supernova') {
    velX = fromDir * 62;
    velY = -28;
    damage = 82;
    color = '#fde047';
    isHeavy = true;
  } else if (reactionType === 'galaxy_ult2_crush') {
    velX = fromDir * 2;
    velY = -1.5;
    damage = 25;
    color = '#6366f1';
    isHeavy = true;
  } else if (reactionType === 'galaxy_ult2_collapse') {
    velX = fromDir * 56;
    velY = -26;
    damage = 65;
    color = '#38bdf8';
    isHeavy = true;
  } else if (reactionType === 'galaxy_ult3_meteor') {
    velX = fromDir * 4;
    velY = -3;
    damage = 16;
    color = '#fde047';
    isHeavy = true;
  } else if (reactionType === 'galaxy_ult3_comet') {
    velX = fromDir * 58;
    velY = -26;
    damage = 70;
    color = '#f97316';
    isHeavy = true;
  } else if (reactionType === 'galaxy_ult4_star') {
    velX = fromDir * 3;
    velY = -2.5;
    damage = 22;
    color = '#38bdf8';
    isHeavy = true;
  } else if (reactionType === 'galaxy_ult4_finish') {
    velX = fromDir * 56;
    velY = -24;
    damage = 66;
    color = '#fde047';
    isHeavy = true;
  } else if (reactionType === 'galaxy_ult5_tick') {
    velX = fromDir * 4;
    velY = -1;
    damage = 26;
    color = '#38bdf8';
    isHeavy = true;
  } else if (reactionType === 'galaxy_ult5_finish') {
    velX = fromDir * 64;
    velY = -28;
    damage = 100;
    color = '#fde047';
    isHeavy = true;
  } else if (reactionType === 'elemental_hit_1') {
    velX = fromDir * 5;
    velY = 0;
    damage = 20;
    color = '#f59e0b';
  } else if (reactionType === 'elemental_hit_2') {
    velX = fromDir * 6.5;
    velY = 0;
    damage = 24;
    color = '#d97706';
  } else if (reactionType === 'elemental_hit_3') {
    velX = fromDir * 8.5;
    velY = 0;
    damage = 30;
    color = '#f59e0b';
  } else if (reactionType === 'elemental_hit_4') {
    velX = fromDir * 44;
    velY = -20;
    damage = 40;
    color = '#fbbf24';
    isHeavy = true;
  } else if (reactionType === 'elemental_uppercut') {
    velX = fromDir * 8;
    velY = -36;
    damage = 30;
    color = '#10b981';
    isHeavy = true;
  } else if (reactionType === 'elemental_far_boulder') {
    velX = fromDir * 24;
    velY = -12;
    damage = 34;
    color = '#f59e0b';
    isHeavy = true;
  } else if (reactionType === 'elemental_ult1_boulder') {
    velX = fromDir * 7;
    velY = -6;
    damage = 28;
    color = '#f59e0b';
    isHeavy = true;
  } else if (reactionType === 'elemental_ult1_finisher') {
    velX = fromDir * 56;
    velY = -26;
    damage = 56;
    color = '#fde047';
    isHeavy = true;
  } else if (reactionType === 'elemental_ult2_crush') {
    velX = 0;
    velY = 0;
    damage = 65;
    color = '#d97706';
    isHeavy = true;
  } else if (reactionType === 'elemental_ult2_geyser') {
    velX = fromDir * 52;
    velY = -30;
    damage = 125;
    color = '#10b981';
    isHeavy = true;
  } else if (reactionType === 'elemental_outer_earth_meteor') {
    velX = fromDir * 68;
    velY = -34;
    damage = 320;
    color = '#f59e0b';
    isHeavy = true;
  } else if (reactionType === 'nova_hit_1') {
    velX = fromDir * 5.5;
    velY = 0;
    damage = 16;
    color = '#fde047';
    isHeavy = false;
  } else if (reactionType === 'nova_hit_2') {
    velX = fromDir * 6.5;
    velY = 0;
    damage = 19;
    color = '#f472b6';
    isHeavy = false;
  } else if (reactionType === 'nova_hit_3') {
    velX = fromDir * 8.5;
    velY = -4;
    damage = 23;
    color = '#ffffff';
    isHeavy = true;
  } else if (reactionType === 'nova_hit_4') {
    velX = fromDir * 10.5;
    velY = -6;
    damage = 27;
    color = '#fde047';
    isHeavy = true;
  } else if (reactionType === 'nova_hit_5') {
    velX = fromDir * 46;
    velY = -20;
    damage = 36;
    color = '#f472b6';
    isHeavy = true;
  } else if (reactionType === 'nova_uppercut') {
    velX = fromDir * 10;
    velY = -30;
    damage = 30;
    color = '#fde047';
    isHeavy = true;
  } else if (reactionType === 'nova_far_bolt') {
    velX = fromDir * 22;
    velY = -8;
    damage = 26;
    color = '#fde047';
    isHeavy = true;
  } else if (reactionType === 'nova_ult1_hit') {
    velX = fromDir * 5;
    velY = -3;
    damage = 26;
    color = '#fde047';
    isHeavy = true;
  } else if (reactionType === 'nova_ult1_finish') {
    velX = fromDir * 58;
    velY = -26;
    damage = 82;
    color = '#f472b6';
    isHeavy = true;
  } else if (reactionType === 'nova_ult2_beam') {
    velX = fromDir * 3;
    velY = -1.5;
    damage = 24;
    color = '#f472b6';
    isHeavy = true;
  } else if (reactionType === 'nova_ult2_crush') {
    velX = fromDir * 60;
    velY = -28;
    damage = 113;
    color = '#fde047';
    isHeavy = true;
  } else if (reactionType === 'nova_ult3_star') {
    velX = fromDir * 4;
    velY = -5;
    damage = 28;
    color = '#ffffff';
    isHeavy = true;
  } else if (reactionType === 'nova_ult3_cataclysm') {
    velX = fromDir * 64;
    velY = -30;
    damage = 103;
    color = '#f472b6';
    isHeavy = true;
  } else if (reactionType === 'waterboy_hit_1') {
    velX = fromDir * 5;
    velY = 0;
    damage = 14;
    color = '#67e8f9';
    isHeavy = false;
  } else if (reactionType === 'waterboy_hit_2') {
    velX = fromDir * 6.5;
    velY = 0;
    damage = 17;
    color = '#38bdf8';
    isHeavy = false;
  } else if (reactionType === 'waterboy_hit_3') {
    velX = fromDir * 8.5;
    velY = -4;
    damage = 21;
    color = '#0ea5e9';
    isHeavy = true;
  } else if (reactionType === 'waterboy_hit_4') {
    velX = fromDir * 11;
    velY = -6;
    damage = 25;
    color = '#38bdf8';
    isHeavy = true;
  } else if (reactionType === 'waterboy_hit_5') {
    velX = fromDir * 44;
    velY = -18;
    damage = 34;
    color = '#cffafe';
    isHeavy = true;
  } else if (reactionType === 'waterboy_uppercut') {
    velX = fromDir * 9;
    velY = -34;
    damage = 28;
    color = '#67e8f9';
    isHeavy = true;
  } else if (reactionType === 'waterboy_far_bolt') {
    velX = fromDir * 22;
    velY = -7;
    damage = 24;
    color = '#22d3ee';
    isHeavy = true;
  } else if (reactionType === 'waterboy_ult1_surge') {
    velX = fromDir * 6;
    velY = -3;
    damage = 25;
    color = '#38bdf8';
    isHeavy = true;
  } else if (reactionType === 'waterboy_ult1_slam') {
    velX = fromDir * 56;
    velY = -24;
    damage = 80;
    color = '#cffafe';
    isHeavy = true;
  } else if (reactionType === 'waterboy_ult2_spin') {
    velX = fromDir * 2;
    velY = -2;
    damage = 22;
    color = '#67e8f9';
    isHeavy = true;
  } else if (reactionType === 'waterboy_ult2_eruption') {
    velX = fromDir * 48;
    velY = -34;
    damage = 87;
    color = '#cffafe';
    isHeavy = true;
  } else if (reactionType === 'waterboy_ult3_geyser') {
    velX = fromDir * 4;
    velY = -6;
    damage = 26;
    color = '#38bdf8';
    isHeavy = true;
  } else if (reactionType === 'waterboy_ult3_tsunami') {
    velX = fromDir * 62;
    velY = -28;
    damage = 118;
    color = '#cffafe';
    isHeavy = true;
  } else if (reactionType === 'beachdude_hit_1') {
    velX = fromDir * 5.5;
    velY = 0;
    damage = 15;
    color = '#67e8f9';
    isHeavy = false;
  } else if (reactionType === 'beachdude_hit_2') {
    velX = fromDir * 7;
    velY = 0;
    damage = 18;
    color = '#fde047';
    isHeavy = false;
  } else if (reactionType === 'beachdude_hit_3') {
    velX = fromDir * 9;
    velY = -4;
    damage = 22;
    color = '#22d3ee';
    isHeavy = true;
  } else if (reactionType === 'beachdude_hit_4') {
    velX = fromDir * 11.5;
    velY = -7;
    damage = 27;
    color = '#ff5e5b';
    isHeavy = true;
  } else if (reactionType === 'beachdude_hit_5') {
    velX = fromDir * 46;
    velY = -19;
    damage = 36;
    color = '#fde047';
    isHeavy = true;
  } else if (reactionType === 'beachdude_uppercut') {
    velX = fromDir * 9;
    velY = -35;
    damage = 29;
    color = '#67e8f9';
    isHeavy = true;
  } else if (reactionType === 'beachdude_far_wave') {
    velX = fromDir * 22;
    velY = -8;
    damage = 25;
    color = '#22d3ee';
    isHeavy = true;
  } else if (reactionType === 'beachdude_ult1_surge') {
    velX = fromDir * 6.5;
    velY = -3;
    damage = 26;
    color = '#67e8f9';
    isHeavy = true;
  } else if (reactionType === 'beachdude_ult1_crash') {
    velX = fromDir * 58;
    velY = -25;
    damage = 84;
    color = '#fde047';
    isHeavy = true;
  } else if (reactionType === 'beachdude_ult2_spin') {
    velX = fromDir * 2.5;
    velY = -2;
    damage = 23;
    color = '#22d3ee';
    isHeavy = true;
  } else if (reactionType === 'beachdude_ult2_spout') {
    velX = fromDir * 50;
    velY = -35;
    damage = 86;
    color = '#ff5e5b';
    isHeavy = true;
  } else if (reactionType === 'beachdude_ult3_surge') {
    velX = fromDir * 4.5;
    velY = -6;
    damage = 26;
    color = '#67e8f9';
    isHeavy = true;
  } else if (reactionType === 'beachdude_ult3_tsunami') {
    velX = fromDir * 64;
    velY = -28;
    damage = 120;
    color = '#fde047';
    isHeavy = true;
  } else if (reactionType === 'beachdude_ult4_drop') {
    velX = fromDir * 4;
    velY = -4;
    damage = 28;
    color = '#fde047';
    isHeavy = true;
  } else if (reactionType === 'beachdude_ult4_nova') {
    velX = fromDir * 66;
    velY = -32;
    damage = 134;
    color = '#ff5e5b';
    isHeavy = true;
  } else if (reactionType === 'naruto_taijutsu_1') {
    velX = fromDir * 5;
    damage = 14;
    color = '#fb923c';
  } else if (reactionType === 'naruto_taijutsu_2') {
    velX = fromDir * 6.5;
    damage = 16;
    color = '#f97316';
  } else if (reactionType === 'naruto_clone_assist_3') {
    velX = fromDir * 8;
    velY = -4;
    damage = 20;
    color = '#f8fafc';
    isHeavy = true;
  } else if (reactionType === 'naruto_taijutsu_4') {
    velX = fromDir * 10;
    velY = -5;
    damage = 24;
    color = '#fbbf24';
    isHeavy = true;
  } else if (reactionType === 'naruto_rasengan_finisher_5') {
    velX = fromDir * 42;
    velY = -18;
    damage = 34;
    color = '#38bdf8';
    isHeavy = true;
  } else if (reactionType === 'naruto_uppercut') {
    velX = fromDir * 9;
    velY = -34;
    damage = 28;
    color = '#fb923c';
    isHeavy = true;
  } else if (reactionType === 'naruto_kunai_far') {
    velX = fromDir * 20;
    velY = -6;
    damage = 24;
    color = '#e2e8f0';
  } else if (reactionType === 'naruto_clone_ambush') {
    velX = fromDir * 14;
    velY = -22;
    damage = 24;
    color = '#fb923c';
    isHeavy = true;
  } else if (reactionType === 'naruto_rasengan_tick') {
    velX = fromDir * 3.5;
    damage = 22;
    color = '#38bdf8';
  } else if (reactionType === 'naruto_rasengan_blast') {
    velX = fromDir * 54;
    velY = -24;
    damage = 94;
    color = '#7dd3fc';
    isHeavy = true;
  } else if (reactionType === 'naruto_barrage_hit') {
    velX = fromDir * 4.2;
    velY = -10;
    damage = 18;
    color = '#fb923c';
  } else if (reactionType === 'naruto_barrage_slam') {
    velX = fromDir * 48;
    velY = -30;
    damage = 90;
    color = '#f97316';
    isHeavy = true;
  } else if (reactionType === 'naruto_rasenshuriken_tick') {
    velX = fromDir * 2.5;
    velY = -4;
    damage = 20;
    color = '#bae6fd';
  } else if (reactionType === 'naruto_rasenshuriken_burst') {
    velX = fromDir * 60;
    velY = -30;
    damage = 125;
    color = '#e0f2fe';
    isHeavy = true;
  } else if (reactionType === 'naruto_bijuudama_tick') {
    velX = fromDir * 5;
    damage = 25;
    color = '#f59e0b';
    isHeavy = true;
  } else if (reactionType === 'naruto_bijuudama_blast') {
    velX = fromDir * 64;
    velY = -32;
    damage = 165;
    color = '#dc2626';
    isHeavy = true;
  } else if (reactionType === 'narutorage1_claw_1') {
    velX = fromDir * 5.5;
    damage = 16;
    color = '#ef4444';
  } else if (reactionType === 'narutorage1_claw_2') {
    velX = fromDir * 7;
    damage = 19;
    color = '#f97316';
  } else if (reactionType === 'narutorage1_arm_pull_3') {
    velX = -fromDir * 7.5;
    velY = -3;
    damage = 21;
    color = '#fb923c';
    isHeavy = true;
  } else if (reactionType === 'narutorage1_spin_4') {
    velX = fromDir * 10;
    velY = -6;
    damage = 25;
    color = '#dc2626';
    isHeavy = true;
  } else if (reactionType === 'narutorage1_finisher_5') {
    velX = fromDir * 46;
    velY = -20;
    damage = 37;
    color = '#fef08a';
    isHeavy = true;
  } else if (reactionType === 'narutorage1_uppercut') {
    velX = fromDir * 10;
    velY = -36;
    damage = 32;
    color = '#ef4444';
    isHeavy = true;
  } else if (reactionType === 'narutorage1_far_arm') {
    velX = -fromDir * 28;
    velY = -7;
    damage = 26;
    color = '#f97316';
    isHeavy = true;
  } else if (reactionType === 'narutorage1_roar') {
    velX = fromDir * 30;
    velY = -24;
    damage = 30;
    color = '#fb923c';
    isHeavy = true;
  } else if (reactionType === 'narutorage1_vermilion_tick') {
    velX = fromDir * 3.5;
    damage = 28;
    color = '#dc2626';
    isHeavy = true;
  } else if (reactionType === 'narutorage1_vermilion_blast') {
    velX = fromDir * 58;
    velY = -26;
    damage = 101;
    color = '#c026d3';
    isHeavy = true;
  } else if (reactionType === 'narutorage1_armslam_whip') {
    velX = fromDir * 4;
    velY = -12;
    damage = 24;
    color = '#ef4444';
    isHeavy = true;
  } else if (reactionType === 'narutorage1_armslam_crash') {
    velX = fromDir * 54;
    velY = -30;
    damage = 114;
    color = '#fb923c';
    isHeavy = true;
  } else if (reactionType === 'narutorage1_frenzy_slash') {
    velX = fromDir * 3.5;
    velY = -6;
    damage = 25;
    color = '#ef4444';
    isHeavy = true;
  } else if (reactionType === 'narutorage1_frenzy_finisher') {
    velX = fromDir * 56;
    velY = -28;
    damage = 110;
    color = '#fef08a';
    isHeavy = true;
  } else if (reactionType === 'narutorage1_rampage_tick') {
    velX = fromDir * 6;
    damage = 30;
    color = '#ef4444';
    isHeavy = true;
  } else if (reactionType === 'narutorage1_rampage_blast') {
    velX = fromDir * 68;
    velY = -34;
    damage = 155;
    color = '#fef08a';
    isHeavy = true;
  } else if (reactionType === 'narutokurama_strike_1') {
    velX = fromDir * 2.5;
    damage = 18;
    color = '#facc15';
  } else if (reactionType === 'narutokurama_claw_2') {
    velX = fromDir * 3.0;
    damage = 20;
    color = '#fb923c';
  } else if (reactionType === 'narutokurama_tail_3') {
    velX = fromDir * 4.5;
    velY = -6;
    damage = 22;
    color = '#fde047';
  } else if (reactionType === 'narutokurama_arm_4') {
    velX = -fromDir * 7.5;
    damage = 24;
    color = '#f59e0b';
  } else if (reactionType === 'narutokurama_bomb_5') {
    velX = fromDir * 6.0;
    velY = -10;
    damage = 28;
    color = '#a855f7';
    isHeavy = true;
  } else if (reactionType === 'narutokurama_finisher_6') {
    velX = fromDir * 38;
    velY = -20;
    damage = 38;
    color = '#fef08a';
    isHeavy = true;
  } else if (reactionType === 'narutokurama_uppercut') {
    velX = fromDir * 6;
    velY = -24;
    damage = 34;
    color = '#fde047';
    isHeavy = true;
  } else if (reactionType === 'narutokurama_far_arm') {
    velX = -fromDir * 30;
    velY = -8;
    damage = 30;
    color = '#facc15';
    isHeavy = true;
  } else if (reactionType === 'narutokurama_roar') {
    velX = fromDir * 26;
    velY = -14;
    damage = 36;
    color = '#f97316';
    isHeavy = true;
  } else if (reactionType === 'narutokurama_fang_tick') {
    velX = fromDir * 4;
    damage = 24;
    color = '#facc15';
    isHeavy = true;
  } else if (reactionType === 'narutokurama_fang_finisher') {
    velX = fromDir * 46;
    velY = -22;
    damage = 94;
    color = '#fde047';
    isHeavy = true;
  } else if (reactionType === 'narutokurama_planetary_tick') {
    velX = fromDir * 3;
    damage = 28;
    color = '#f59e0b';
    isHeavy = true;
  } else if (reactionType === 'narutokurama_planetary_blast') {
    velX = fromDir * 52;
    velY = -25;
    damage = 103;
    color = '#fef08a';
    isHeavy = true;
  } else if (reactionType === 'narutokurama_bijuudama_tick') {
    velX = fromDir * 5;
    damage = 36;
    color = '#a855f7';
    isHeavy = true;
  } else if (reactionType === 'narutokurama_bijuudama_mega') {
    velX = fromDir * 58;
    velY = -28;
    damage = 132;
    color = '#c084fc';
    isHeavy = true;
  } else if (reactionType === 'narutokurama_colossus_tick') {
    velX = fromDir * 4;
    velY = -4;
    damage = 38;
    color = '#fde047';
    isHeavy = true;
  } else if (reactionType === 'narutokurama_colossus_slam') {
    velX = fromDir * 60;
    velY = -30;
    damage = 156;
    color = '#f59e0b';
    isHeavy = true;
  } else if (reactionType === 'narutokurama_shuriken_tick') {
    velX = fromDir * 3;
    velY = -5;
    damage = 38;
    color = '#f97316';
    isHeavy = true;
  } else if (reactionType === 'narutokurama_shuriken_blast') {
    velX = fromDir * 62;
    velY = -32;
    damage = 148;
    color = '#fef08a';
    isHeavy = true;
  } else if (reactionType === 'narutokurama_truth_tick') {
    velX = fromDir * 4;
    damage = 36;
    color = '#0f172a';
    isHeavy = true;
  } else if (reactionType === 'narutokurama_truth_finish') {
    velX = fromDir * 64;
    velY = -30;
    damage = 150;
    color = '#fde047';
    isHeavy = true;
  } else if (reactionType === 'narutokurama_cataclysm_tick') {
    velX = fromDir * 6;
    damage = 45;
    color = '#c084fc';
    isHeavy = true;
  } else if (reactionType === 'narutokurama_cataclysm_blast') {
    velX = fromDir * 70;
    velY = -34;
    damage = 190;
    color = '#fef08a';
    isHeavy = true;
  } else if (reactionType === 'narutokurama_ashura_tick') {
    velX = fromDir * 4;
    velY = -6;
    damage = 42;
    color = '#fde047';
    isHeavy = true;
  } else if (reactionType === 'narutokurama_ashura_apocalypse') {
    velX = fromDir * 78;
    velY = -38;
    damage = 240;
    color = '#fef08a';
    isHeavy = true;
  } else if (reactionType === 'warrior2_club_1') {
    velX = fromDir * 4.5;
    damage = 34;
    color = '#94a3b8';
    isHeavy = true;
  } else if (reactionType === 'warrior2_cleave_2') {
    velX = fromDir * 5.5;
    damage = 42;
    color = '#94a3b8';
    isHeavy = true;
  } else if (reactionType === 'warrior2_skull_3') {
    velX = fromDir * 7;
    velY = -12;
    damage = 54;
    color = '#64748b';
    isHeavy = true;
  } else if (reactionType === 'warrior2_titan_4') {
    velX = fromDir * 48;
    velY = -20;
    damage = 78;
    color = '#94a3b8';
    isHeavy = true;
  } else if (reactionType === 'warrior2_ram') {
    velX = fromDir * 16;
    velY = -10;
    damage = 42;
    color = '#94a3b8';
    isHeavy = true;
  } else if (reactionType === 'warrior2_uppercut') {
    velX = fromDir * 6;
    velY = -32;
    damage = 46;
    color = '#94a3b8';
    isHeavy = true;
  } else if (reactionType === 'warrior2_bounce_slam') {
    velX = fromDir * 4;
    velY = -26;
    damage = 40;
    color = '#64748b';
    isHeavy = true;
  } else if (reactionType === 'warrior2_ult1_knee') {
    velX = fromDir * 2;
    damage = 20;
    color = '#94a3b8';
    isHeavy = true;
  } else if (reactionType === 'warrior2_ult1_suplex') {
    velX = -fromDir * 5;
    velY = -8;
    damage = 36;
    color = '#94a3b8';
    isHeavy = true;
  } else if (reactionType === 'warrior2_ult1_pound') {
    velX = fromDir * 1.5;
    damage = 14;
    color = '#64748b';
    isHeavy = false;
  } else if (reactionType === 'warrior2_ult1_spine') {
    velX = fromDir * 3;
    velY = -10;
    damage = 32;
    color = '#94a3b8';
    isHeavy = true;
  } else if (reactionType === 'warrior2_ult1_finish') {
    velX = fromDir * 52;
    velY = -22;
    damage = 48;
    color = '#94a3b8';
    isHeavy = true;
  } else if (reactionType === 'warrior2_ult2_ram') {
    velX = fromDir * 14;
    damage = 18;
    color = '#94a3b8';
    isHeavy = true;
  } else if (reactionType === 'warrior2_ult2_toss') {
    velX = fromDir * 44;
    velY = -14;
    damage = 42;
    color = '#64748b';
    isHeavy = true;
  } else if (reactionType === 'warrior2_ult2_maul') {
    velX = fromDir * 2;
    damage = 13;
    color = '#94a3b8';
    isHeavy = false;
  } else if (reactionType === 'warrior2_ult2_press') {
    velX = fromDir * 3;
    velY = -12;
    damage = 34;
    color = '#64748b';
    isHeavy = true;
  } else if (reactionType === 'warrior2_ult2_finish') {
    velX = fromDir * 54;
    velY = -24;
    damage = 46;
    color = '#94a3b8';
    isHeavy = true;
  } else if (reactionType === 'warrior2_ult3_clinch') {
    velX = fromDir * 2;
    damage = 18;
    color = '#94a3b8';
    isHeavy = true;
  } else if (reactionType === 'warrior2_ult3_backbreak') {
    velX = fromDir * 2;
    velY = -10;
    damage = 34;
    color = '#64748b';
    isHeavy = true;
  } else if (reactionType === 'warrior2_ult3_chokedrop') {
    velX = fromDir * 2;
    velY = -8;
    damage = 28;
    color = '#64748b';
    isHeavy = true;
  } else if (reactionType === 'warrior2_ult3_rampage') {
    velX = fromDir * 2;
    damage = 14;
    color = '#94a3b8';
    isHeavy = false;
  } else if (reactionType === 'warrior2_ult3_powerbomb') {
    velX = fromDir * 3;
    velY = -14;
    damage = 38;
    color = '#64748b';
    isHeavy = true;
  } else if (reactionType === 'warrior2_ult3_collarup') {
    velX = fromDir * 4;
    velY = -18;
    damage = 18;
    color = '#94a3b8';
    isHeavy = true;
  } else if (reactionType === 'warrior2_ult3_finish') {
    velX = fromDir * 58;
    velY = -26;
    damage = 36;
    color = '#94a3b8';
    isHeavy = true;
  } else if (reactionType === 'aimbot_punch_1') {
    velX = fromDir * 2.5;
    damage = 11;
    color = '#22d3ee';
    isHeavy = false;
  } else if (reactionType === 'aimbot_punch_2') {
    velX = fromDir * 3;
    damage = 13;
    color = '#22d3ee';
    isHeavy = false;
  } else if (reactionType === 'aimbot_punch_3') {
    velX = fromDir * 3.5;
    damage = 15;
    color = '#38bdf8';
    isHeavy = false;
  } else if (reactionType === 'aimbot_punch_4') {
    velX = fromDir * 4;
    velY = -3;
    damage = 17;
    color = '#38bdf8';
    isHeavy = true;
  } else if (reactionType === 'aimbot_punch_5') {
    velX = fromDir * 5;
    velY = -6;
    damage = 20;
    color = '#ef4444';
    isHeavy = true;
  } else if (reactionType === 'aimbot_punch_6') {
    velX = fromDir * 28;
    velY = -10;
    damage = 26;
    color = '#ef4444';
    isHeavy = true;
  } else if (reactionType === 'aimbot_uppercut') {
    velX = fromDir * 4;
    velY = -28;
    damage = 24;
    color = '#22d3ee';
    isHeavy = true;
  } else if (reactionType === 'aimbot_bounce_slam') {
    velX = fromDir * 8;
    velY = -16;
    damage = 28;
    color = '#ef4444';
    isHeavy = true;
  } else if (reactionType === 'aimbot_ult1_tick') {
    velX = fromDir * 1.2;
    damage = 6;
    color = '#22d3ee';
    isHeavy = false;
  } else if (reactionType === 'aimbot_ult1_finish') {
    velX = fromDir * 38;
    velY = -16;
    damage = 32;
    color = '#ef4444';
    isHeavy = true;
  } else if (reactionType === 'aimbot_ult2_tick') {
    velX = fromDir * 1.2;
    damage = 5;
    color = '#38bdf8';
    isHeavy = false;
  } else if (reactionType === 'aimbot_ult2_finish') {
    velX = fromDir * 42;
    velY = -18;
    damage = 35;
    color = '#ef4444';
    isHeavy = true;
  } else if (reactionType === 'aimbot_ult3_tick') {
    velX = fromDir * 1.0;
    damage = 5;
    color = '#ef4444';
    isHeavy = false;
  } else if (reactionType === 'aimbot_ult3_finish') {
    velX = fromDir * 44;
    velY = -20;
    damage = 40;
    color = '#22d3ee';
    isHeavy = true;
  } else if (reactionType === 'aimbot_ult4_sky_slam') {
    velX = fromDir * 2;
    velY = -18;
    damage = 14;
    color = '#22d3ee';
    isHeavy = true;
  } else if (reactionType === 'aimbot_ult4_air_punch') {
    velX = fromDir * 0.8;
    damage = 4;
    color = '#38bdf8';
    isHeavy = false;
  } else if (reactionType === 'aimbot_ult4_final_slam') {
    velX = fromDir * 48;
    velY = -22;
    damage = 56;
    color = '#ef4444';
    isHeavy = true;
  } else if (reactionType === 'legospeed_hit_1') {
    velX = fromDir * 4;
    velY = 0;
    damage = 12;
    color = '#F5CD2F';
    isHeavy = false;
  } else if (reactionType === 'legospeed_hit_2') {
    velX = fromDir * 5;
    velY = -1;
    damage = 14;
    color = '#ef4444';
    isHeavy = false;
  } else if (reactionType === 'legospeed_hit_3') {
    velX = fromDir * 7;
    velY = -2;
    damage = 18;
    color = '#F5CD2F';
    isHeavy = false;
  } else if (reactionType === 'legospeed_hit_4') {
    velX = fromDir * 24;
    velY = -6;
    damage = 24;
    color = '#38bdf8';
    isHeavy = true;
  } else if (reactionType === 'legospeed_hit_5') {
    velX = fromDir * 42;
    velY = -9;
    damage = 32;
    color = '#ef4444';
    isHeavy = true;
  } else if (reactionType === 'legospeed_far_bolt') {
    velX = fromDir * 26;
    velY = -7;
    damage = 26;
    color = '#F5CD2F';
    isHeavy = true;
  } else if (reactionType === 'legospeed_uppercut') {
    velX = fromDir * 9;
    velY = -34;
    damage = 28;
    color = '#F5CD2F';
    isHeavy = true;
  } else if (reactionType === 'legospeed_ult1_cannon') {
    velX = fromDir * 48;
    velY = -16;
    damage = 145;
    color = '#F5CD2F';
    isHeavy = true;
  } else if (reactionType === 'legospeed_ult2_slash') {
    velX = fromDir * 3;
    velY = -1.5;
    damage = 21;
    color = '#ef4444';
    isHeavy = true;
  } else if (reactionType === 'legospeed_ult2_crater') {
    velX = fromDir * 36;
    velY = -24;
    damage = 78;
    color = '#F5CD2F';
    isHeavy = true;
  } else if (reactionType === 'legospeed_ult3_tick') {
    velX = fromDir * 1.5;
    velY = -2.5;
    damage = 18;
    color = '#F5CD2F';
    isHeavy = false;
  } else if (reactionType === 'legospeed_ult3_finish') {
    velX = fromDir * 46;
    velY = -22;
    damage = 95;
    color = '#ef4444';
    isHeavy = true;
  } else if (reactionType === 'legospeed_ult4_punch') {
    velX = fromDir * 60;
    velY = -24;
    damage = 215;
    color = '#ffffff';
    isHeavy = true;
  }

  return { damage, velX, velY, color, isHeavy };
}

export const MECH_GRENADE_COOLDOWN_FRAMES = 600; // 10 seconds at 60fps

export function canThrowMechGrenade(grenadeCooldown: number, isDownHeld: boolean): boolean {
  return isDownHeld && grenadeCooldown <= 0;
}

export const MAX_ACTIVE_CLONES = 4;
export const CLONER_FAR_M1_COOLDOWN_FRAMES = 180; // 3 seconds at 60fps
export const QATTARA_FAR_M1_COOLDOWN_FRAMES = 120; // 2 seconds at 60fps
export const DRAGON2_FAR_M1_COOLDOWN_FRAMES = 120; // 2 seconds at 60fps
export const LIGHTNING2_FAR_M1_COOLDOWN_FRAMES = 120; // 2 seconds at 60fps
export const WHITE2_FAR_M1_COOLDOWN_FRAMES = 75; // 1.25 seconds at 60fps
export const WHITE2_GROUND_BOUNCE_COOLDOWN_FRAMES = 90; // 1.5 seconds at 60fps
export const WHITE2_FLOW_STEP_COOLDOWN_FRAMES = 40; // 0.67s cooldown (nerfed from 16f infinite dash-chain spam)
export const WHITE2_MAX_FLOW_EXTENDS_PER_COMBO = 2; // Max 2 free dash-extensions per combo before resetting
export const WHITE2_FLOW_ULT_GAIN = 8; // Reduced ult gain on dash-tap extender
export const SPIDERMAN_FAR_M1_COOLDOWN_FRAMES = 75; // 1.25 seconds at 60fps
export const BUBBLEGUM2_FAR_M1_COOLDOWN_FRAMES = 96; // 1.6 seconds at 60fps
export const BUBBLEGUM2_TRAP_COOLDOWN_FRAMES = 300; // 5.0 seconds at 60fps
export const CRAG_FAR_M1_COOLDOWN_FRAMES = 132; // 2.2 seconds at 60fps
export const BOXER_FAR_M1_COOLDOWN_FRAMES = 108; // 1.8 seconds at 60fps
export const MECCA_FAR_M1_COOLDOWN_FRAMES = 84; // 1.4 seconds at 60fps
export const MECCA_TRAP_COOLDOWN_FRAMES = 360; // 6.0 seconds at 60fps
export const TENTACLE_FAR_M1_COOLDOWN_FRAMES = 96; // 1.6 seconds at 60fps
export const TENTACLE_TRAP_COOLDOWN_FRAMES = 330; // 5.5 seconds at 60fps
export const TENTACLE2_FAR_M1_COOLDOWN_FRAMES = 90; // 1.5 seconds at 60fps
export const TENTACLE2_TRAP_COOLDOWN_FRAMES = 330; // 5.5 seconds at 60fps
export const TENTACLE2_SMART_SHORT_RANGE_PX = 225;
export const TENTACLE2_AI_MISSILE_INITIAL_FRAMES = 105; // 1.75s initial arming delay
export const TENTACLE2_AI_MISSILE_CYCLE_FRAMES = 225; // 3.75s autonomous missile salvo cycle
export const TENTACLE2_AI_LOCK_TELEGRAPH_FRAMES = 24; // 0.4s holographic target lock before firing
export const WARRIOR_FAR_M1_COOLDOWN_FRAMES = 84; // 1.4 seconds at 60fps
export const WARRIOR_BOUNCE_COOLDOWN_FRAMES = 108; // 1.8 seconds at 60fps
export const WARRIOR2_FAR_M1_COOLDOWN_FRAMES = 120; // 2.0 seconds at 60fps
export const WARRIOR2_BOUNCE_COOLDOWN_FRAMES = 114; // 1.9 seconds at 60fps
export const AIMBOT_BOUNCE_COOLDOWN_FRAMES = 120; // 2.0 seconds at 60fps
export const AIMBOT_UPPERCUT_COOLDOWN_FRAMES = 96; // 1.6 seconds at 60fps
export const GUNGIRL_SWITCH_COOLDOWN_FRAMES = 18; // 0.3s crisp weapon swap
export const MONKEYKING_FAR_M1_COOLDOWN_FRAMES = 96; // 1.6 seconds at 60fps
export const GALAXYMAN_FAR_M1_COOLDOWN_FRAMES = 84; // 1.4 seconds at 60fps
export const ELEMENTAL_FAR_M1_COOLDOWN_FRAMES = 84; // 1.4 seconds at 60fps
export const NOVA_FAR_M1_COOLDOWN_FRAMES = 78; // 1.3 seconds at 60fps
export const WATERBOY_FAR_M1_COOLDOWN_FRAMES = 72; // 1.2 seconds at 60fps
export const BEACHDUDE_FAR_M1_COOLDOWN_FRAMES = 68; // 1.13 seconds at 60fps
export const LEGOSPEED_FAR_M1_COOLDOWN_FRAMES = 62; // ~1.03 seconds at 60fps
export const ELEMENTAL_OUTER_EARTH_COOLDOWN_FRAMES = 1080; // 18 seconds independent cooldown (no meter needed)

export function canUseElementalOuterEarth(outerEarthCooldown: number): boolean {
  return outerEarthCooldown <= 0;
}

export function canDropBubblegum2Trap(trapCooldown: number, isDownHeld: boolean): boolean {
  return isDownHeld && trapCooldown <= 0;
}

export function canDropMeccaTrap(trapCooldown: number, isDownHeld: boolean): boolean {
  return isDownHeld && trapCooldown <= 0;
}

export function canDropTentacleTrap(trapCooldown: number, isDownHeld: boolean): boolean {
  return isDownHeld && trapCooldown <= 0;
}

export function canDropTentacle2Trap(trapCooldown: number, isDownHeld: boolean): boolean {
  return isDownHeld && trapCooldown <= 0;
}

export interface Tentacle2SmartStrikeResult {
  inRange: boolean;
  isBehind: boolean;
  knockbackDir: 1 | -1;
  relX: number;
  relY: number;
}

/**
 * Evaluates Tentacle Man 2's Smart-Body short-range strike:
 * even if facing away from a nearby opponent, one of his dorsal limbs automatically
 * targets and strikes the enemy within short range.
 */
export function evaluateTentacle2SmartStrike(
  attackerX: number,
  attackerY: number,
  attackerDir: number,
  oppX: number,
  oppY: number,
  oppIsKO: boolean,
  shortRangePx: number = TENTACLE2_SMART_SHORT_RANGE_PX
): Tentacle2SmartStrikeResult {
  const rawDx = oppX - attackerX;
  const absDx = Math.abs(rawDx);
  const absDy = Math.abs(attackerY - oppY);
  const faceDir: 1 | -1 = attackerDir >= 0 ? 1 : -1;
  const signedFacingDx = rawDx * faceDir;
  const isBehind = signedFacingDx < 0;
  const knockbackDir: 1 | -1 = rawDx >= 0 ? 1 : -1;
  const inRange = !oppIsKO && absDx <= shortRangePx && absDy < 135;

  return {
    inRange,
    isBehind,
    knockbackDir,
    relX: signedFacingDx,
    relY: oppY - attackerY - 64,
  };
}

export function canExecuteWarriorBounce(bounceCooldown: number, isDownHeld: boolean): boolean {
  return isDownHeld && bounceCooldown <= 0;
}

export function canExecuteWhite2FlowStep(
  dashCooldown: number,
  flowChainCount: number,
  isAttacking: boolean,
  oppExistsAndAlive: boolean,
  distX: number,
  oppState: string
): boolean {
  if (dashCooldown > 0) return false;
  if (flowChainCount >= WHITE2_MAX_FLOW_EXTENDS_PER_COMBO) return false;
  if (isAttacking) return true;
  if (!oppExistsAndAlive || Math.abs(distX) >= 245) return false;
  return ['hit_1', 'hit_2', 'hit_3', 'hit_launch', 'stunned', 'wall_slam'].includes(oppState);
}

export function canExecuteWarrior2Bounce(bounceCooldown: number, isDownHeld: boolean): boolean {
  return isDownHeld && bounceCooldown <= 0;
}

export function canExecuteAimbotBounce(bounceCooldown: number, isDownHeld: boolean): boolean {
  return isDownHeld && bounceCooldown <= 0;
}

export function canExecuteAimbotUppercut(
  uppercutCooldown: number,
  attackerY: number,
  floorY: number,
  oppState: string,
  oppY: number,
  oppAirborne: boolean
): boolean {
  if (uppercutCooldown > 0) return false;
  // Prevent mid-air uppercut spam or climbing indefinitely into the sky
  if (floorY - attackerY > 36) return false;
  if (
    oppState === 'hit_launch' ||
    (oppAirborne && floorY - oppY > 120)
  ) {
    return false;
  }
  return true;
}

export function computeWarrior2ChaseStep(
  attackerX: number,
  targetX: number,
  width: number,
  wallMargin = 90,
  stepSpeed = 30,
  reachThreshold = 122
): { nextX: number; nextDir: 1 | -1; inReach: boolean } {
  const gap = targetX - attackerX;
  const nextDir: 1 | -1 = gap >= 0 ? 1 : -1;
  if (Math.abs(gap) <= reachThreshold) {
    return { nextX: attackerX, nextDir, inReach: true };
  }
  const move = Math.min(stepSpeed, Math.abs(gap) - reachThreshold * 0.65);
  const rawX = attackerX + nextDir * Math.max(0, move);
  const minX = Math.min(wallMargin, width * 0.5);
  const maxX = Math.max(width - wallMargin, width * 0.5);
  const nextX = Math.max(minX, Math.min(maxX, rawX));
  const inReach = Math.abs(targetX - nextX) <= reachThreshold;
  return { nextX, nextDir, inReach };
}

export function canSwitchGunGirlWeapon(switchCooldown: number): boolean {
  return switchCooldown <= 0;
}

export function computeFighterMaxHp(characterId: string): number {
  if (characterId === 'legoman3') return 1650;
  if (characterId === 'warrior2' || characterId === 'narutokurama') return 1550;
  if (characterId === 'crag') return 1500;
  if (characterId === 'monkeyking2') return 1480;
  if (characterId === 'tentacle2' || characterId === 'narutorage1') return 1400;
  if (characterId === 'legoman' || characterId === 'elemental' || characterId === 'gangster') return 1350;
  if (characterId === 'legoman2' || characterId === 'beachdude') return 1280 + (characterId === 'legoman2' ? 20 : 0);
  if (characterId === 'legomanspeed') return 1320;
  if (characterId === 'tentacle' || characterId === 'warrior' || characterId === 'nova' || characterId === 'naruto') return 1250;
  if (characterId === 'titan' || characterId === 'galaxyman' || characterId === 'waterboy') return 1200;
  if (characterId === 'lightning2' || characterId === 'spiderman' || characterId === 'boxer' || characterId === 'gungirl' || characterId === 'monkeyking') return 1150;
  if (characterId === 'white2' || characterId === 'mecca') return 1100;
  if (characterId === 'aimbot') return 750;
  return 1000;
}

export function computeFighterMaxEvades(characterId: string): number {
  return characterId === 'crag' ? 2 : 3;
}

export function applyHorizontalFriction(velX: number, state: string, isAirborne: boolean): number {
  if (state === 'roll') {
    const next = velX * 0.94;
    return Math.abs(next) < 0.2 ? 0 : next;
  }
  if (
    state === 'dash' ||
    state === 'far_m1_warrior' ||
    state === 'warrior_ult1_suplex' ||
    state === 'warrior_ult3_crush' ||
    state === 'warrior_ult4_skycutscene' ||
    state === 'aimbot_ult1_blitz' ||
    state === 'aimbot_ult2_barrage' ||
    state === 'aimbot_ult3_siphon' ||
    state === 'aimbot_ult4_skycutscene' ||
    state === 'far_m1_warrior2' ||
    state === 'warrior2_ult1_marathon' ||
    state === 'warrior2_ult2_siegetoss' ||
    state === 'warrior2_ult3_symphony' ||
    state === 'gungirl_ult1_gunkata' ||
    state === 'gungirl_ult5_nuke' ||
    state === 'far_m1_galaxyman' ||
    state === 'galaxy_ult1_supernova' ||
    state === 'galaxy_ult4_constellation' ||
    state === 'far_m1_nova' ||
    state === 'nova_ult1_blitz' ||
    state === 'nova_ult2_dive' ||
    state === 'nova_ult3_crush' ||
    state === 'far_m1_waterboy' ||
    state === 'waterboy_ult1_wave' ||
    state === 'waterboy_ult2_vortex' ||
    state === 'waterboy_ult3_rain' ||
    state === 'waterboy_ult3_crash' ||
    state === 'far_m1_beachdude' ||
    state === 'beachdude_ult1_surf' ||
    state === 'beachdude_ult2_vortex' ||
    state === 'beachdude_ult3_tsunami' ||
    state === 'beachdude_ult4_meteor' ||
    state === 'far_m1_legospeed' ||
    state === 'legospeed_ult1_cannon' ||
    state === 'legospeed_ult2_mirage' ||
    state === 'legospeed_ult3_vortex' ||
    state === 'legospeed_ult4_infinite' ||
    state === 'tentacle2_ult3_webmatrix' ||
    state === 'tentacle2_ult4_orbitaldrop' ||
    state === 'far_m1_naruto' ||
    state === 'naruto_clone_trap' ||
    state === 'naruto_ult1_rasengan' ||
    state === 'naruto_ult2_barrage' ||
    state === 'naruto_ult3_rasenshuriken' ||
    state === 'naruto_ult4_kurama' ||
    state === 'far_m1_narutorage1' ||
    state === 'narutorage1_roar' ||
    state === 'narutorage1_ult1_vermilion' ||
    state === 'narutorage1_ult2_armslam' ||
    state === 'narutorage1_ult3_frenzy' ||
    state === 'narutorage1_ult4_rampage' ||
    state === 'far_m1_narutokurama' ||
    state === 'narutokurama_roar' ||
    state === 'narutokurama_ult1_fang' ||
    state === 'narutokurama_ult2_planetary' ||
    state === 'narutokurama_ult3_bijuudama' ||
    state === 'narutokurama_ult4_colossus' ||
    state === 'narutokurama_ult5_rasenshuriken' ||
    state === 'narutokurama_ult6_truthseeker' ||
    state === 'narutokurama_ult7_cataclysm' ||
    state === 'narutokurama_ult8_ashura' ||
    state === 'far_m1_legoman2' ||
    state === 'lego2_ult1_webblitz' ||
    state === 'lego2_ult2_webslam' ||
    state === 'lego2_ult3_spidermech' ||
    state === 'lego2_ult4_multiverse' ||
    state === 'far_m1_legoman3' ||
    state === 'lego3_ult1_toilet' ||
    state === 'lego3_ult2_steamroller' ||
    state === 'lego3_ult3_piano' ||
    state === 'lego3_ult4_train' ||
    state === 'lego3_ult5_fortress' ||
    state === 'far_m1_gangster' ||
    state === 'gangster_ult1_driveby' ||
    state === 'gangster_ult2_beatdown' ||
    state === 'gangster_ult3_cement' ||
    state === 'gangster_ult4_godfather' ||
    state === 'far_m1_monkeyking2' ||
    state === 'monkeyking2_acro_dive' ||
    state === 'monkeyking2_transform' ||
    state === 'monkeyking2_ult1_cyclone' ||
    state === 'monkeyking2_ult2_clones' ||
    state === 'monkeyking2_ult3_pillar' ||
    state === 'monkeyking2_ult4_nirvana' ||
    state === 'monkeyking2_ult5_cataclysm'
  ) {
    const next = velX * 0.94;
    return Math.abs(next) < 0.3 ? 0 : next;
  }
  const isKnockbackState =
    state === 'hit_launch' ||
    state === 'hit_1' ||
    state === 'hit_2' ||
    state === 'hit_3' ||
    state === 'wall_slam';
  if (isKnockbackState) {
    const next = velX * (isAirborne ? 0.985 : 0.82);
    return Math.abs(next) < 0.15 ? 0 : next;
  }
  if (state === 'idle') {
    // Crisp planted stop: prevent ice-skating after releasing movement or exiting dashes
    const next = velX * 0.22;
    return Math.abs(next) < 0.6 ? 0 : next;
  }
  if (state === 'run') {
    return velX * 0.85;
  }
  // Attack / special windups: tight ground traction so attacks don't skate past targets
  const next = velX * (isAirborne ? 0.86 : 0.62);
  return Math.abs(next) < 0.35 ? 0 : next;
}

export function stepQattaraSwordWaveState(
  x: number,
  vx: number,
  life: number,
  ts: number,
  arenaWidth: number
): { x: number; life: number; active: boolean } {
  const nextX = x + vx * ts;
  const nextLife = life - 0.024 * ts;
  const inBounds = nextX > 40 && nextX < arenaWidth - 40;
  return {
    x: nextX,
    life: nextLife,
    active: nextLife > 0 && inBounds,
  };
}

export type ClonerMoveSource = 'm1' | 'far_m1' | 'uppercut' | 'ultimate';

export function isClonerCloneSpawnAllowed(source: ClonerMoveSource): boolean {
  return source === 'ultimate';
}

export function canSpawnActiveClone(activeCount: number, maxClones: number = MAX_ACTIVE_CLONES): boolean {
  return activeCount < maxClones;
}

export function computeSupermanHoverY(
  floorY: number,
  animFrame: number,
  state: string
): { hoverOffset: number; targetY: number } {
  const groundedOrFallingStates = ['hit_launch', 'roll', 'getup', 'wall_slide', 'wall_slam', 'stunned', 'KO'];
  if (groundedOrFallingStates.includes(state)) {
    return { hoverOffset: 0, targetY: floorY };
  }

  let hoverOffset = 28 + Math.sin(animFrame * 0.09) * 5;
  if (state === 'superman_solar_ascend') {
    hoverOffset = 195 + Math.sin(animFrame * 0.14) * 5;
  } else if (state === 'superman_heat_vision' || state === 'superman_freeze_breath') {
    hoverOffset = 52 + Math.sin(animFrame * 0.1) * 4;
  } else if (state === 'superman_solar_dive' || state === 'superman_meteor_dive') {
    hoverOffset = 24;
  } else if (state === 'run' || state === 'dash') {
    hoverOffset = 32 + Math.sin(animFrame * 0.16) * 3;
  } else if (state === 'uppercut') {
    hoverOffset = 68 + Math.sin(animFrame * 0.2) * 4;
  }

  return { hoverOffset, targetY: floorY - hoverOffset };
}

export function computeFlashVortexOrbitPoint(
  centerX: number,
  centerY: number,
  angle: number,
  radiusX: number,
  radiusY: number
): { x: number; y: number; facingDir: number } {
  const x = centerX + Math.cos(angle) * radiusX;
  const y = centerY + Math.sin(angle) * radiusY;
  // Tangent horizontal velocity direction along ellipse: dx/dangle = -sin(angle)
  const facingDir = -Math.sin(angle) >= 0 ? 1 : -1;
  return { x, y, facingDir };
}

export function canExecuteLightUppercut(
  uppercutCooldown: number,
  opponentState: string,
  opponentAirborne: boolean
): boolean {
  if (uppercutCooldown > 0) return false;
  if (
    opponentState === 'hit_launch' ||
    (opponentAirborne && ['hit_1', 'hit_2', 'hit_3', 'hit_launch'].includes(opponentState))
  ) {
    return false;
  }
  return true;
}

export function updateEvadeCharges(
  currentCharges: number,
  timer: number,
  maxCharges = 3,
  rechargeCooldown = 480
): { currentCharges: number; timer: number; didRecharge: boolean } {
  if (currentCharges >= maxCharges) {
    return { currentCharges: maxCharges, timer: 0, didRecharge: false };
  }
  const nextTimer = timer + 1;
  if (nextTimer >= rechargeCooldown) {
    return { currentCharges: currentCharges + 1, timer: 0, didRecharge: true };
  }
  return { currentCharges, timer: nextTimer, didRecharge: false };
}

export const ULTIMATE_GAINS = {
  LAND_HIT: 18,
  TAKE_HIT: 8,
  PASSIVE_TICK: 0.08,
} as const;

export function computeFighterUltimateGainMultiplier(characterId?: string): number {
  if (characterId === 'aimbot') return 0.22; // ~4.5x slower ultimate loading
  return 1.0;
}

export function addUltimateCharge(current: number, amount: number, characterId?: string): number {
  if (amount <= 0) {
    return Math.max(0, current + amount);
  }
  const multiplier = computeFighterUltimateGainMultiplier(characterId);
  return Math.min(100, Math.max(0, current + amount * multiplier));
}

export function interpolateAngle(current: number, target: number, rate = 0.22): number {
  return current + (target - current) * rate;
}

export function clampWallBounce(
  posX: number,
  velX: number,
  width: number,
  wallMargin = 80
): { posX: number; velX: number; newDir?: number } {
  if (posX < wallMargin) {
    const bounced = Math.abs(velX) > 5 ? velX * -0.4 : velX;
    return { posX: wallMargin, velX: bounced, newDir: 1 };
  } else if (posX > width - wallMargin) {
    const bounced = Math.abs(velX) > 5 ? velX * -0.4 : velX;
    return { posX: width - wallMargin, velX: bounced, newDir: -1 };
  }
  return { posX, velX };
}

export function computeComboScale(count: number): number {
  if (count <= 1) return 1;
  return Math.min(2.5, 1 + count * 0.12);
}

export interface JoystickState {
  knobX: number;
  knobY: number;
  left: boolean;
  right: boolean;
  down: boolean;
  intensity: number;
}

export function computeJoystickState(
  dx: number,
  dy: number,
  maxRadius = 36,
  deadzone = 0.25
): JoystickState {
  const dist = Math.hypot(dx, dy);
  const clampedDist = Math.min(dist, maxRadius);
  const angle = dist > 0 ? Math.atan2(dy, dx) : 0;

  const knobX = dist > 0 ? Math.cos(angle) * clampedDist : 0;
  const knobY = dist > 0 ? Math.sin(angle) * clampedDist : 0;

  const normalizedX = maxRadius > 0 ? knobX / maxRadius : 0;
  const normalizedY = maxRadius > 0 ? knobY / maxRadius : 0;
  const intensity = maxRadius > 0 ? clampedDist / maxRadius : 0;

  const left = normalizedX < -deadzone;
  const right = normalizedX > deadzone;
  const down = normalizedY > deadzone * 0.75;

  return { knobX, knobY, left, right, down, intensity };
}

const OFFENSIVE_STATE_EXACT = new Set([
  'uppercut',
  'kick_4',
  'bubble_blow',
  'zigzag_dash',
  'solar_beam',
  'titan_spin',
  'titan_mega',
  'master_gut_rush',
  'master_minigun',
  'white2_ground_bounce',
  'bg2_trap_drop',
  'mech_grenade_throw',
  'mech_gatling_ult',
  'mech_carpet_bomb',
  'mech_robot_overdrive',
  'warrior_ground_bounce',
  'warrior_tackle',
  'warrior2_ground_bounce',
  'warrior2_ram',
  'aimbot_ground_bounce',
]);

const OFFENSIVE_STATE_PREFIXES = [
  'punch',
  'mega_',
  'far_m1_',
  'flash_',
  'superman_',
  'cloner_',
  'qattara_',
  'dragon2_',
  'l2_',
  'white2_ult',
  'spider_ult',
  'bg2_ult',
  'crag_ult',
  'boxer_',
  'mecca_',
  'tentacle_',
  'tentacle2_',
  'warrior_',
  'warrior2_',
  'aimbot_',
  'gungirl_',
  'monkey_',
  'monkeyking2_',
  'lego_',
  'lego2_',
  'lego3_',
  'legospeed_',
  'gangster_',
  'galaxy_',
  'elemental_',
  'nova_',
  'waterboy_',
  'beachdude_',
  'naruto_',
  'narutorage1_',
  'narutokurama_',
];

export function isOffensiveActionState(state: string): boolean {
  if (!state) return false;
  if (OFFENSIVE_STATE_EXACT.has(state)) return true;
  if (state.includes('ultimate')) return true;
  return OFFENSIVE_STATE_PREFIXES.some((prefix) => state.startsWith(prefix));
}

const CINEMATIC_OR_ULT_EXACT_STATES = new Set([
  'mega_windup',
  'mega_strike',
  'titan_spin',
  'titan_mega',
  'master_gut_rush',
  'master_minigun',
  'zigzag_dash',
  'solar_beam',
  'flash_blitz',
  'flash_vortex',
  'superman_heat_vision',
  'superman_freeze_breath',
  'superman_meteor_dive',
  'mech_gatling_ult',
  'mech_carpet_bomb',
  'mech_robot_overdrive',
  'boxer_ult1_combo',
  'boxer_ult1_slam',
  'boxer_ult1_swing',
]);

const CINEMATIC_OR_ULT_SUBSTRINGS = [
  '_ult',
  'ultimate',
  'cutscene',
  'flash_imp_',
  'superman_solar_',
  '_skycutscene',
];

export function isCinematicUltState(state: string): boolean {
  if (!state) return false;
  if (CINEMATIC_OR_ULT_EXACT_STATES.has(state)) return true;
  return CINEMATIC_OR_ULT_SUBSTRINGS.some((token) => state.includes(token));
}

const LOCKABLE_HIT_OR_STUN_STATES = new Set([
  'hit_1',
  'hit_2',
  'hit_3',
  'hit_launch',
  'stunned',
  'wall_slide',
  'wall_slam',
]);

export interface CutsceneLockCheckParams {
  defenderState: string;
  defenderStunTimer: number;
  opponentState: string;
  anyCutsceneRefActive: boolean;
}

export function isCutsceneOrUltGrabLock(params: CutsceneLockCheckParams): boolean {
  if (params.anyCutsceneRefActive) return true;
  if (
    LOCKABLE_HIT_OR_STUN_STATES.has(params.defenderState) &&
    isCinematicUltState(params.opponentState)
  ) {
    return true;
  }
  if (
    params.defenderState === 'stunned' &&
    params.defenderStunTimer > 30 &&
    isOffensiveActionState(params.opponentState)
  ) {
    return true;
  }
  return false;
}

const BREAKOUT_ELIGIBLE_STATES = new Set([
  'hit_1',
  'hit_2',
  'hit_3',
  'hit_launch',
  'stunned',
  'wall_slide',
  'wall_slam',
]);

const HIGH_THREAT_HIT_STATES = new Set([
  'hit_3',
  'hit_launch',
  'stunned',
  'wall_slide',
  'wall_slam',
]);

export interface AiBreakoutEvadeParams {
  defenderState: string;
  defenderStunTimer: number;
  opponentState: string;
  anyCutsceneRefActive: boolean;
  evadeCharges: number;
  dashCooldown: number;
  aiBreakoutLockout: number;
  invulnerableTimer: number;
  aiHitsTakenInCombo: number;
  aiHitstunFrames: number;
  hp: number;
  maxHp: number;
  breakoutChance: number;
  rand: number;
}

export function shouldAiBreakoutEvade(params: AiBreakoutEvadeParams): boolean {
  if (params.evadeCharges <= 0) return false;
  if (params.dashCooldown > 0) return false;
  if (params.aiBreakoutLockout > 0) return false;
  if (params.invulnerableTimer > 0) return false;
  if (!BREAKOUT_ELIGIBLE_STATES.has(params.defenderState)) return false;
  if (
    isCutsceneOrUltGrabLock({
      defenderState: params.defenderState,
      defenderStunTimer: params.defenderStunTimer,
      opponentState: params.opponentState,
      anyCutsceneRefActive: params.anyCutsceneRefActive,
    })
  ) {
    return false;
  }

  const isHighThreat = HIGH_THREAT_HIT_STATES.has(params.defenderState);
  const isMultiHitCombo = params.aiHitsTakenInCombo >= 2;
  const isProlongedHitstun = params.aiHitstunFrames >= 18;
  const isCriticalHp =
    params.maxHp > 0 && params.hp / params.maxHp < 0.28 && params.aiHitstunFrames >= 8;

  if (!isHighThreat && !isMultiHitCombo && !isProlongedHitstun && !isCriticalHp) {
    return false;
  }

  // Conserve final evade charge against mild light pokes unless threat is genuine
  if (
    params.evadeCharges === 1 &&
    !isHighThreat &&
    params.aiHitsTakenInCombo < 3 &&
    !isCriticalHp
  ) {
    return false;
  }

  return params.rand < params.breakoutChance;
}

export function computeSmartEvadeDashDir(
  posX: number,
  oppX: number,
  arenaWidth: number,
  wallMargin = 80
): 1 | -1 {
  const awayDir: 1 | -1 = oppX >= posX ? -1 : 1;
  const cornerBuffer = wallMargin + 150;
  if (posX <= cornerBuffer && awayDir === -1) {
    return 1; // Cross-up out of the left corner toward arena center
  }
  if (posX >= arenaWidth - cornerBuffer && awayDir === 1) {
    return -1; // Cross-up out of the right corner toward arena center
  }
  return awayDir;
}

export function isProjectileThreateningAi(
  projX: number,
  projVx: number,
  aiX: number,
  maxRange = 230
): boolean {
  const dist = Math.abs(projX - aiX);
  if (dist >= maxRange) return false;
  if (Math.abs(projVx) < 0.5) {
    return dist < Math.min(maxRange, 130);
  }
  return (projX <= aiX && projVx > 0) || (projX >= aiX && projVx < 0);
}

export function isOpponentFacingTarget(
  oppX: number,
  oppDir: number,
  targetX: number
): boolean {
  if (Math.abs(oppX - targetX) < 18) return true;
  return (oppX < targetX && oppDir > 0) || (oppX > targetX && oppDir < 0);
}

