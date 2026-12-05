import type { Bee, GameConfig, Intent, RunState } from "./types";

export function createRun(cfg: GameConfig, width: number, height: number): RunState {
  const count = Math.max(1, Math.floor(cfg.bees.count));
  const bees: Bee[] = [];
  for (let i = 0; i < count; i += 1) {
    const angle = (Math.PI * 2 * i) / count;
    bees.push({
      angle,
      x: width / 2 + Math.cos(angle) * cfg.bees.orbit,
      y: height / 2 + Math.sin(angle) * cfg.bees.orbit,
      cooldown: 0,
    });
  }
  return {
    x: width / 2,
    y: height / 2,
    hp: cfg.hive.health,
    timeLeft: cfg.durationSec,
    score: 0,
    over: false,
    won: false,
    flash: 0,
    bees,
    pests: [],
    stings: [],
    spawnAcc: 0.75,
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

export function moveHive(run: RunState, intent: Intent, cfg: GameConfig, dt: number): void {
  let ix = intent.x;
  let iy = intent.y;
  const mag = Math.hypot(ix, iy);
  if (mag > 1) {
    ix /= mag;
    iy /= mag;
  }
  const pad = cfg.hive.radius + 6;
  run.x += ix * cfg.hive.speed * dt;
  run.y += iy * cfg.hive.speed * dt;
  run.x = clamp(run.x, pad, run.width - pad);
  run.y = clamp(run.y, pad, run.height - pad);
}

export function moveBees(run: RunState, cfg: GameConfig, dt: number): void {
  const follow = Math.min(1, dt * 4);
  for (const bee of run.bees) {
    bee.angle += cfg.bees.orbitSpeed * dt;
    const goalX = run.x + Math.cos(bee.angle) * cfg.bees.orbit;
    const goalY = run.y + Math.sin(bee.angle) * cfg.bees.orbit;
    bee.x += (goalX - bee.x) * follow;
    bee.y += (goalY - bee.y) * follow;
  }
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
