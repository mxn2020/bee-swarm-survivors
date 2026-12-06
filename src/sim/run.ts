import type { Bee, GameConfig, Intent, Ranks, RunState, Tune } from "./types";

export function createRun(
  cfg: GameConfig,
  tune: Tune,
  ranks: Ranks,
  width: number,
  height: number,
  duration: number,
): RunState {
  const count = Math.max(1, Math.floor(tune.bees));
  const bees: Bee[] = [];
  for (let i = 0; i < count; i += 1) {
    const angle = (Math.PI * 2 * i) / count;
    bees.push({
      angle,
      x: width / 2 + Math.cos(angle) * tune.orbit,
      y: height / 2 + Math.sin(angle) * tune.orbit,
      cooldown: 0,
    });
  }
  return {
    x: width / 2,
    y: height / 2,
    hp: cfg.hive.health,
    timeLeft: duration,
    elapsed: 0,
    score: 0,
    honey: 0,
    xp: 0,
    over: false,
    won: false,
    flash: 0,
    offersDone: 0,
    bonusDamage: 0,
    bonusRateMs: 0,
    bonusSpeed: 0,
    bonusBees: 0,
    ranks: { ...ranks },
    bees,
    pests: [],
    gems: [],
    stings: [],
    spawnAcc: 0,
    width,
    height,
  };
}

export function resizeRun(run: RunState, width: number, height: number): void {
  run.width = Math.max(1, width);
  run.height = Math.max(1, height);
  const pad = 32;
  run.x = clamp(run.x, pad, run.width - pad);
  run.y = clamp(run.y, pad, run.height - pad);
}

export function moveHive(run: RunState, intent: Intent, tune: Tune, cfg: GameConfig, dt: number): void {
  let ix = intent.x;
  let iy = intent.y;
  const mag = Math.hypot(ix, iy);
  if (mag > 1) {
    ix /= mag;
    iy /= mag;
  }
  const pad = cfg.hive.radius + 8;
  run.x = clamp(run.x + ix * tune.speed * dt, pad, run.width - pad);
  run.y = clamp(run.y + iy * tune.speed * dt, pad, run.height - pad);
}

export function moveBees(run: RunState, tune: Tune, dt: number): void {
  const follow = Math.min(1, dt * 4);
  for (const bee of run.bees) {
    bee.angle += tune.orbitSpeed * dt;
    const goalX = run.x + Math.cos(bee.angle) * tune.orbit;
    const goalY = run.y + Math.sin(bee.angle) * tune.orbit;
    bee.x += (goalX - bee.x) * follow;
    bee.y += (goalY - bee.y) * follow;
  }
}

export function addBee(run: RunState, tune: Tune): void {
  const angle = run.bees.length * 0.9;
  run.bees.push({
    angle,
    x: run.x + Math.cos(angle) * tune.orbit,
    y: run.y + Math.sin(angle) * tune.orbit,
    cooldown: 0,
  });
}

function clamp(value: number, min: number, max: number): number {
  const lo = Math.min(min, max);
  const hi = Math.max(min, max);
  if (value < lo) {
    return lo;
  }
  if (value > hi) {
    return hi;
  }
  return value;
}
