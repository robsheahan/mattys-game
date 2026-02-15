// ── All tunable numbers in one place ──

export const GAME = {
  WIDTH: 800,
  HEIGHT: 600,
  GROUND_Y: 560,       // top of ground strip
  GROUND_HEIGHT: 40,
};

export const PLAYER = {
  WIDTH: 36,
  HEIGHT: 56,
  SPEED: 300,
  Y: GAME.GROUND_Y - 28,  // feet on ground
  AIM_LINE_LENGTH: 80,
  AIM_LINE_COLOR: 0x00ffff,
  AIM_LINE_ALPHA: 0.5,
};

export const WATER = {
  RADIUS: 4,
  SPEED: 700,
  GRAVITY_Y: 80,        // gentle arc
  MAX_ALIVE: 3000,       // ms before auto-destroy
  FIRE_RATE: 150,        // ms between shots
};

export const FIRE = {
  WIDTH: 28,
  HEIGHT: 32,
  MIN_SPEED: 30,
  MAX_SPEED: 55,
  SPAWN_INTERVAL: 1800,  // base for level 1 (slow, few)
  SPAWN_VARIANCE: 300,
  MARGIN: 60,
  SWAY_AMOUNT: 0.3,
};

// 10 levels — each one harder
export const LEVELS = {
  TOTAL: 10,
  KILLS_PER_LEVEL: 15,    // advance every 15 kills
  // Speed multiplier: level 1 = 1.0, level 10 = 2.5
  speedMult: (level: number) => 1 + (level - 1) * 0.17,
  // Spawn interval: level 1 = 1800ms, level 10 = 400ms
  spawnInterval: (level: number) => 1800 - (level - 1) * 155,
  // Spawn variance shrinks so later levels are more relentless
  spawnVariance: (level: number) => 300 - (level - 1) * 20,
};

export const TOKEN = {
  RADIUS: 8,
  GRAVITY_Y: 200,
  BOUNCE: 0.4,
  BASE_COUNT: 1,          // tokens per normal kill
  CRIT_MULTIPLIER: 10,    // tokens on crit
  CRIT_CHANCE: 0.10,      // 10%
  COLLECT_Y: GAME.GROUND_Y - 5,  // auto-collect near ground
};

export const COMBO = {
  DECAY_TIME: 2000,       // ms before combo resets
  MULTIPLIER_PER: 0.5,    // score = base × (1 + combo × this)
};

export const EVOLUTION = {
  TIER_1_GOAL: 500,       // tokens to reach Tier 2
  BAR_SEGMENTS: 10,
};

export const JUICE = {
  SHAKE_INTENSITY: 3,
  SHAKE_DURATION: 80,
  CRIT_SHAKE_INTENSITY: 8,
  CRIT_SHAKE_DURATION: 150,
  FLASH_DURATION: 60,
  SQUASH_SCALE: 0.7,
  STRETCH_SCALE: 1.3,
  SQUASH_DURATION: 60,
};

export const SCORE = {
  BASE_PER_KILL: 10,
};

export const COLORS = {
  SKY_TOP: 0x1a1a2e,
  SKY_BOTTOM: 0x16213e,
  GROUND: 0x2d5a27,
  GROUND_DARK: 0x1e3d1a,
  PLAYER: 0x4488ff,
  PLAYER_SKIN: 0xffcc99,
  WATER: 0x00ccff,
  FIRE_OUTER: 0xff6600,
  FIRE_INNER: 0xffcc00,
  TOKEN: 0xffd700,
  TOKEN_SHINE: 0xffec80,
  STEAM: 0xcccccc,
  COMBO_TEXT: 0xff4444,
  BAR_BG: 0x333333,
  BAR_FILL_LOW: 0xff8800,
  BAR_FILL_HIGH: 0xffd700,
};
