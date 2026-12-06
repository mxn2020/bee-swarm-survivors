import type { Ranks } from "./types";

export const SAVE_VERSION = 2;

const KEY = "bee-swarm-survivors";

export interface SaveData extends Ranks {
  version: number;
  bestScore: number;
  runs: number;
  lastScore: number;
  honey: number;
  muted: boolean;
}

export function emptySave(): SaveData {
  return {
    version: SAVE_VERSION,
    bestScore: 0,
    runs: 0,
    lastScore: 0,
    honey: 0,
    sting: 0,
    rate: 0,
    speed: 0,
    swarm: 0,
    muted: false,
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

export function commitRun(score: number, honey: number): SaveData {
  const save = loadSave();
  const stung = whole(score);
  save.runs += 1;
  save.lastScore = stung;
  save.honey = whole(save.honey + honey);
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

export function toggleMuted(): boolean {
  const save = loadSave();
  save.muted = !save.muted;
  saveGame(save);
  return save.muted;
}

function migrate(data: Partial<SaveData>): SaveData | null {
  if (data.version !== 1 && data.version !== SAVE_VERSION) {
    return null;
  }
  if (typeof data.bestScore !== "number" || !Number.isFinite(data.bestScore)) {
    return null;
  }
  return {
    version: SAVE_VERSION,
    bestScore: whole(data.bestScore),
    runs: finite(data.runs),
    lastScore: finite(data.lastScore),
    honey: finite(data.honey),
    sting: finite(data.sting),
    rate: finite(data.rate),
    speed: finite(data.speed),
    swarm: finite(data.swarm),
    muted: data.muted === true,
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
