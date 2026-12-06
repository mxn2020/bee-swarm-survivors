import { economy } from "./config";
import { loadSave, saveGame, type SaveData } from "./save";
import type { UpgradeId, UpgradeSpec } from "./types";

export function costFor(spec: UpgradeSpec, rank: number): number {
  return spec.baseCost + rank * spec.costStep;
}

export function tryBuy(kind: UpgradeId): { save: SaveData; cost: number; rank: number } | null {
  const save = loadSave();
  const spec = economy.upgrades[kind];
  if (save[kind] >= spec.maxRank) {
    return null;
  }
  const cost = costFor(spec, save[kind]);
  if (save.honey < cost) {
    return null;
  }
  save.honey -= cost;
  save[kind] += 1;
  saveGame(save);
  return { save, cost, rank: save[kind] };
}

export function cheapestCost(): number {
  let best = 0;
  for (const spec of Object.values(economy.upgrades)) {
    if (best === 0 || spec.baseCost < best) {
      best = spec.baseCost;
    }
  }
  return best;
}
