// Persistent save data (localStorage)

const SAVE_KEY = 'fire-evolution-save';

export type WeaponId = 'pistol' | 'hose' | 'ff_hose' | 'med_ff_hose' | 'lg_ff_hose' | 'fire_truck';

export const WEAPONS: {
  id: WeaponId;
  name: string;
  cost: number;
  texture: string;
  waterTexture: string;
  description: string;
  fireRateMult: number;   // lower = faster
  speedMult: number;
  spreadCount: number;    // total projectiles per shot
  spreadAngle: number;    // angle between spread shots
  fireSpeedMult: number;  // how fast enemy fires fall (scales with weapon tier)
}[] = [
  {
    id: 'pistol',
    name: 'Water Pistol',
    cost: 0,
    texture: 'player',
    waterTexture: 'water',
    description: 'Basic water pistol',
    fireRateMult: 1,
    speedMult: 1,
    spreadCount: 1,
    spreadAngle: 0,
    fireSpeedMult: 1,
  },
  {
    id: 'hose',
    name: 'Fire Hose',
    cost: 100,
    texture: 'player_hose',
    waterTexture: 'water_hose',
    description: 'Faster fire rate  •  3-way spread',
    fireRateMult: 0.6,
    speedMult: 1.3,
    spreadCount: 3,
    spreadAngle: 0.12,
    fireSpeedMult: 1.3,
  },
  {
    id: 'ff_hose',
    name: 'Firefighter Hose',
    cost: 200,
    texture: 'player_ff_hose',
    waterTexture: 'water_big',
    description: 'Big shots  •  5-way spread  •  Fast',
    fireRateMult: 0.5,
    speedMult: 1.4,
    spreadCount: 5,
    spreadAngle: 0.1,
    fireSpeedMult: 1.6,
  },
  {
    id: 'med_ff_hose',
    name: 'Medium FF Hose',
    cost: 300,
    texture: 'player_med_ff',
    waterTexture: 'water_big',
    description: 'Powerful spray  •  7-way spread',
    fireRateMult: 0.4,
    speedMult: 1.5,
    spreadCount: 7,
    spreadAngle: 0.08,
    fireSpeedMult: 1.9,
  },
  {
    id: 'lg_ff_hose',
    name: 'Large FF Hose',
    cost: 400,
    texture: 'player_lg_ff',
    waterTexture: 'water_huge',
    description: 'Massive water blast  •  9-way fan',
    fireRateMult: 0.35,
    speedMult: 1.6,
    spreadCount: 9,
    spreadAngle: 0.07,
    fireSpeedMult: 2.2,
  },
  {
    id: 'fire_truck',
    name: 'Fire Truck',
    cost: 500,
    texture: 'player_truck',
    waterTexture: 'water_huge',
    description: 'Ultimate weapon  •  11-way tsunami',
    fireRateMult: 0.25,
    speedMult: 1.8,
    spreadCount: 11,
    spreadAngle: 0.06,
    fireSpeedMult: 2.5,
  },
];

export interface SaveData {
  tokens: number;
  owned: WeaponId[];
  equipped: WeaponId;
  // legacy
  hasHose?: boolean;
}

const DEFAULT_SAVE: SaveData = {
  tokens: 0,
  owned: ['pistol'],
  equipped: 'pistol',
};

export function loadSave(): SaveData {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      const parsed = { ...DEFAULT_SAVE, ...JSON.parse(raw) };
      // Migrate legacy save
      if (parsed.hasHose && !parsed.owned.includes('hose')) {
        parsed.owned.push('hose');
        parsed.equipped = 'hose';
      }
      delete parsed.hasHose;
      // Ensure pistol is always owned
      if (!parsed.owned.includes('pistol')) parsed.owned.push('pistol');
      return parsed;
    }
  } catch {}
  return { ...DEFAULT_SAVE, owned: [...DEFAULT_SAVE.owned] };
}

export function writeSave(data: SaveData) {
  localStorage.setItem(SAVE_KEY, JSON.stringify(data));
}

export function getWeapon(id: WeaponId) {
  return WEAPONS.find(w => w.id === id)!;
}

export function getEquippedWeapon(save: SaveData) {
  return getWeapon(save.equipped);
}
