// ── All tunable numbers in one place ──

// Textures are generated at this multiplier for sharper graphics
export const TEX_SCALE = 3;

export const GAME = {
  WIDTH: 800,
  HEIGHT: 600,
  GROUND_Y: 560,       // top of ground strip
  GROUND_HEIGHT: 40,
};

export const PLAYER = {
  WIDTH: 56,
  HEIGHT: 56,
  SPEED: 250,
  Y: GAME.GROUND_Y,       // bottom-anchored — wheels on ground
  AIM_LINE_COLOR: 0x00ffff,
  AIM_LINE_ALPHA: 0.4,
  // Hand position offsets from sprite origin (hose pivot point)
  HAND_DX: 25,
  HAND_DY: -12,
  HOSE_LENGTH: 35,   // pixels from hand to nozzle tip
};

export const WATER = {
  RADIUS: 4,
  SPEED: 700,
  GRAVITY_Y: 80,        // gentle arc
  MAX_ALIVE: 3000,       // ms before auto-destroy
  FIRE_RATE: 90,         // ms between shots (firehose rate)
};

export const FIRE = {
  WIDTH: 28,
  HEIGHT: 32,
  MIN_SPEED: 30,
  MAX_SPEED: 55,
  SPAWN_VARIANCE: 300,
  MARGIN: 60,
  SWAY_AMOUNT: 0.3,
};

// 10 levels — each one harder
export const LEVELS: {
  embers: number;
  speedMult: number;
  spawnInterval: number;
}[] = [
  { embers: 5,  speedMult: 1.0,  spawnInterval: 1800 },
  { embers: 8,  speedMult: 1.15, spawnInterval: 1600 },
  { embers: 12, speedMult: 1.3,  spawnInterval: 1400 },
  { embers: 16, speedMult: 1.45, spawnInterval: 1200 },
  { embers: 21, speedMult: 1.6,  spawnInterval: 1050 },
  { embers: 27, speedMult: 1.75, spawnInterval: 900  },
  { embers: 33, speedMult: 1.9,  spawnInterval: 750  },
  { embers: 40, speedMult: 2.05, spawnInterval: 620  },
  { embers: 48, speedMult: 2.2,  spawnInterval: 500  },
  { embers: 57, speedMult: 2.5,  spawnInterval: 400  },
];

// Firehose weapon stats (fixed — no upgrades)
export const FIREHOSE = {
  SPREAD_COUNT: 1,
  SPREAD_ANGLE: 0,
  SPEED_MULT: 1.3,
  WATER_TEXTURE: 'water_hose',
  PLAYER_TEXTURE: 'player_hose',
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
  STEAM: 0xcccccc,
};
