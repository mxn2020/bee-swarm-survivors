export const SAVE_VERSION = 1;

const KEY = "bee-swarm-survivors";

export interface SaveData {
  version: number;
  bestScore: number;
  runs: number;
  lastScore: number;
}

export function emptySave(): SaveData {
  return {
    version: SAVE_VERSION,
    bestScore: 0,
    runs: 0,
    lastScore: 0,
  };
}

export function loadSave(): SaveData {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      return emptySave();
    }
    const data = JSON.parse(raw) as Partial<SaveData>;
    return migrate(data) ?? emptySave();
  } catch {
    return emptySave();
  }
}

export function saveGame(state: SaveData): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    return;
  }
}

export function commitRun(score: number): SaveData {
  const save = loadSave();
  const stung = whole(score);
  save.runs += 1;
  save.lastScore = stung;
  if (stung > save.bestScore) {
    save.bestScore = stung;
  }
  saveGame(save);
  return save;
}

export function rememberBest(score: number): void {
  const save = loadSave();
  const stung = whole(score);
  if (stung <= save.bestScore) {
    return;
  }
  save.bestScore = stung;
  save.lastScore = stung;
  saveGame(save);
}

function migrate(data: Partial<SaveData>): SaveData | null {
  if (data.version !== SAVE_VERSION) {
    return null;
  }
  if (typeof data.bestScore !== "number" || !Number.isFinite(data.bestScore)) {
    return null;
  }
  const runs = finite(data.runs);
  const lastScore = finite(data.lastScore);
  return {
    version: SAVE_VERSION,
    bestScore: whole(data.bestScore),
    runs,
    lastScore,
  };
}

function finite(value: unknown): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return 0;
  }
  return whole(value);
}

function whole(value: number): number {
  return Math.max(0, Math.floor(value));
}
