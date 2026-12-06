import { gameConfig, economy } from "./config";
import { stepRun } from "./combat";
import { applyPick, offerChoices } from "./offer";
import { createRun } from "./run";
import { cheapestCost } from "./shop";
import { emptyRanks, makeTune, ZERO_BONUS } from "./tune";
import type { Intent, Ranks, RunState } from "./types";

export interface PolicyResult {
  level: number;
  policy: string;
  runs: number;
  wins: number;
  first60: number;
  honey: number;
  score: number;
  time: number;
}

export function runPolicies(runs: number, seed: number): PolicyResult[] {
  const count = Math.max(1, Math.min(80, Math.floor(runs)));
  const ranks = emptyRanks();
  const swarm: Ranks = { sting: 0, rate: 0, speed: 0, swarm: 3 };
  return [
    batch("kite", count, seed, ranks, kite),
    batch("idle", count, seed + 101, ranks, idle),
    batch("corner", count, seed + 202, ranks, corner),
    batch("swarm", count, seed + 303, swarm, idle),
  ];
}

export { cheapestCost };

function batch(
  policy: string,
  runs: number,
  seed: number,
  ranks: Ranks,
  choose: (run: RunState) => Intent,
): PolicyResult {
  let wins = 0;
  let first60 = 0;
  let honey = 0;
  let score = 0;
  let time = 0;
  for (let i = 0; i < runs; i += 1) {
    const end = play(choose, makeRng(seed + i * 17), ranks);
    wins += end.won ? 1 : 0;
    first60 += end.elapsed >= 60 || end.won ? 1 : 0;
    honey += end.honey;
    score += end.score;
    time += end.elapsed;
  }
  return { level: economy.level, policy, runs, wins, first60, honey, score, time };
}

function play(choose: (run: RunState) => Intent, rng: () => number, ranks: Ranks): RunState {
  const tune = makeTune(gameConfig, economy, ranks, ZERO_BONUS);
  const run = createRun(gameConfig, tune, ranks, 1280, 720, economy.durationSec);
  const dt = 1 / 30;
  const steps = economy.durationSec * 30 + 8;
  for (let i = 0; i < steps && !run.over; i += 1) {
    const signal = stepRun(run, choose(run), gameConfig, economy, tune, dt, rng);
    if (signal !== "offer") {
      continue;
    }
    const pick = offerChoices(run.offersDone)[0];
    if (pick) {
      applyPick(run, tune, pick, gameConfig, economy);
    }
  }
  return run;
}

function idle(): Intent {
  return { x: 0, y: 0 };
}

function corner(run: RunState): Intent {
  const dx = 48 - run.x;
  const dy = 48 - run.y;
  const mag = Math.hypot(dx, dy);
  if (mag < 10) {
    return { x: 0, y: 0 };
  }
  return { x: dx / mag, y: dy / mag };
}

function kite(run: RunState): Intent {
  let nx = 0;
  let ny = 0;
  let nearest = 1e9;
  for (const pest of run.pests) {
    const dx = pest.x - run.x;
    const dy = pest.y - run.y;
    const dist = Math.hypot(dx, dy) || 1;
    if (dist < nearest) {
      nearest = dist;
      nx = dx / dist;
      ny = dy / dist;
    }
  }
  let x = nearest < 1e8 ? -nx : 0;
  let y = nearest < 1e8 ? -ny : 0;
  const edge = Math.min(run.x, run.y, run.width - run.x, run.height - run.y);
  const cx = (run.width / 2 - run.x) / run.width;
  const cy = (run.height / 2 - run.y) / run.height;
  if (edge < 90 || nearest > 200) {
    x += cx * 2.2;
    y += cy * 2.2;
  }
  const mag = Math.hypot(x, y);
  if (mag < 0.001) {
    return { x: 0, y: 0 };
  }
  return { x: x / mag, y: y / mag };
}

function makeRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}
