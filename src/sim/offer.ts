import { addBee } from "./run";
import { makeTune } from "./tune";
import type { Economy, GameConfig, PickId, RunState, Tune } from "./types";

const SETS: PickId[][] = [
  ["damage", "rate", "swarm"],
  ["speed", "damage", "rate"],
];

export function offerChoices(index: number): PickId[] {
  return SETS[index] ?? SETS[0] ?? [];
}

export function applyPick(run: RunState, tune: Tune, id: PickId, cfg: GameConfig, eco: Economy): void {
  if (id === "damage") {
    run.bonusDamage += eco.runPicks.damage;
  } else if (id === "rate") {
    run.bonusRateMs += eco.runPicks.rateMs;
  } else if (id === "speed") {
    run.bonusSpeed += eco.runPicks.speed;
  } else {
    run.bonusBees += eco.runPicks.bees;
    addBee(run, tune);
  }
  const next = makeTune(cfg, eco, run.ranks, run);
  tune.speed = next.speed;
  tune.cooldown = next.cooldown;
  tune.damage = next.damage;
  tune.bees = next.bees;
  run.offersDone += 1;
}
