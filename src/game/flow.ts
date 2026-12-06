import { track } from "@analytics";
import { economy, gameConfig } from "../sim/config";
import { createRun } from "../sim/run";
import { commitRun, loadSave, rememberBest, type SaveData } from "../sim/save";
import { tryBuy } from "../sim/shop";
import { makeTune, ZERO_BONUS } from "../sim/tune";
import type { Phase, Ranks, RunState, Tune, UpgradeId } from "../sim/types";

export interface RoundStart {
  run: RunState;
  tune: Tune;
  bank: number;
  best: number;
}

export function previewRound(width: number, height: number): RoundStart {
  return openRound(width, height, false);
}

export function startRound(width: number, height: number): RoundStart {
  return openRound(width, height, true);
}

export function finishRound(run: RunState): SaveData {
  const save = commitRun(run.score, run.honey);
  const props = { level: economy.level, score: run.score };
  if (run.won) {
    track("level_complete", props);
  } else {
    track("level_fail", props);
  }
  return save;
}

export function buyUpgrade(kind: UpgradeId): SaveData | null {
  const bought = tryBuy(kind);
  if (!bought) {
    return null;
  }
  track("upgrade_bought", { upgrade: kind, rank: bought.rank, cost: bought.cost });
  return bought.save;
}

export function noteHide(run: RunState, phase: Phase): void {
  if (phase !== "play" || run.over) {
    return;
  }
  rememberBest(run.score);
}

function openRound(width: number, height: number, live: boolean): RoundStart {
  const save = loadSave();
  const ranks: Ranks = {
    sting: save.sting,
    rate: save.rate,
    speed: save.speed,
    swarm: save.swarm,
  };
  const tune = makeTune(gameConfig, economy, ranks, ZERO_BONUS);
  const run = createRun(gameConfig, tune, ranks, width, height, economy.durationSec);
  if (live) {
    track("level_start", { level: economy.level, attempt: save.runs + 1 });
  }
  return { run, tune, bank: save.honey, best: save.bestScore };
}
