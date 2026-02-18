// Persistent save data (localStorage)

const SAVE_KEY = 'mattys-game-save';

export interface SaveData {
  highestLevel: number;
}

const DEFAULT_SAVE: SaveData = {
  highestLevel: 0,
};

export function loadSave(): SaveData {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      return { ...DEFAULT_SAVE, ...JSON.parse(raw) };
    }
  } catch {}
  return { ...DEFAULT_SAVE };
}

export function writeSave(data: SaveData) {
  localStorage.setItem(SAVE_KEY, JSON.stringify(data));
}
