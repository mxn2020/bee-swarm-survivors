import { moveBees, moveHive } from "./run";
import { waveAt } from "./tune";
import type { Economy, GameConfig, Intent, Pest, RunState, StepSignal, Tune } from "./types";

export function stepRun(
  run: RunState,
  intent: Intent,
  cfg: GameConfig,
  eco: Economy,
  tune: Tune,
  dt: number,
  rng: () => number = Math.random,
): StepSignal {
  if (run.over) {
    return "over";
  }
  fadeFx(run, dt);
  moveHive(run, intent, tune, cfg, dt);
  moveBees(run, tune, dt);
  spawnPests(run, eco, dt, rng);
  movePests(run, eco, dt);
  stingPests(run, cfg, tune, dt);
  magnetGems(run, tune, dt);
  hurtHive(run, cfg, dt);
  run.elapsed += dt;
  run.timeLeft -= dt;
  if (run.hp <= 0) {
    run.hp = 0;
    run.over = true;
    run.won = false;
    return "over";
  }
  if (run.timeLeft <= 0) {
    run.timeLeft = 0;
    run.over = true;
    run.won = true;
    return "over";
  }
  const mark = eco.offerAtSec[run.offersDone];
  if (mark !== undefined && run.elapsed >= mark) {
    return "offer";
  }
  return "play";
}

function spawnPests(run: RunState, eco: Economy, dt: number, rng: () => number): void {
  const wave = waveAt(eco, Math.max(run.elapsed, eco.graceSec));
  if (!wave) {
    return;
  }
  if (run.elapsed < eco.graceSec) {
    run.spawnAcc = wave.spawnEveryMs / 1000;
    return;
  }
  const every = wave.spawnEveryMs / 1000;
  run.spawnAcc += dt;
  if (run.pests.length >= wave.maxAlive) {
    run.spawnAcc = Math.min(run.spawnAcc, every);
    return;
  }
  if (run.spawnAcc < every) {
    return;
  }
  run.spawnAcc = 0;
  const spot = edgePoint(run.width, run.height, rng);
  run.pests.push({
    x: spot.x,
    y: spot.y,
    wobble: rng() * Math.PI * 2,
    alive: true,
    hp: wave.hp,
    maxHp: wave.hp,
    hit: 0,
  });
}

function edgePoint(width: number, height: number, rng: () => number): { x: number; y: number } {
  const edge = Math.floor(rng() * 4);
  const margin = 36;
  if (edge === 0) {
    return { x: rng() * width, y: -margin };
  }
  if (edge === 1) {
    return { x: width + margin, y: rng() * height };
  }
  if (edge === 2) {
    return { x: rng() * width, y: height + margin };
  }
  return { x: -margin, y: rng() * height };
}

function movePests(run: RunState, eco: Economy, dt: number): void {
  const wave = waveAt(eco, run.elapsed);
  const speed = wave?.speed ?? 0;
  for (const pest of run.pests) {
    const dx = run.x - pest.x;
    const dy = run.y - pest.y;
    const dist = Math.hypot(dx, dy) || 1;
    pest.wobble += dt * 2.4;
    const side = Math.sin(pest.wobble) * speed * 0.35;
    pest.x += (dx / dist) * speed * dt + (-dy / dist) * side * dt;
    pest.y += (dy / dist) * speed * dt + (dx / dist) * side * dt;
    pest.hit = Math.max(0, pest.hit - dt);
  }
}

function stingPests(run: RunState, cfg: GameConfig, tune: Tune, dt: number): void {
  const reach = tune.stingRange + cfg.pests.radius;
  for (const bee of run.bees) {
    bee.cooldown = Math.max(0, bee.cooldown - dt);
    if (bee.cooldown > 0) {
      continue;
    }
    const pest = nearestPest(run.pests, bee.x, bee.y, reach);
    if (!pest) {
      continue;
    }
    pest.hp -= tune.damage;
    pest.hit = 0.16;
    bee.cooldown = tune.cooldown;
    bee.x = pest.x;
    bee.y = pest.y;
    const killed = pest.hp <= 0;
    if (killed) {
      pest.alive = false;
      run.score += 1;
      run.gems.push({ x: pest.x, y: pest.y, life: tune.gemLife });
    }
    run.stings.push({ x: pest.x, y: pest.y, life: killed ? 0.22 : 0.1 });
  }
  run.pests = run.pests.filter((pest) => pest.alive);
  if (run.stings.length > 24) {
    run.stings.splice(0, run.stings.length - 24);
  }
  if (run.gems.length > 40) {
    run.gems.splice(0, run.gems.length - 40);
  }
}

function nearestPest(pests: Pest[], x: number, y: number, reach: number): Pest | null {
  let best: Pest | null = null;
  let bestDist = reach;
  for (const pest of pests) {
    if (!pest.alive) {
      continue;
    }
    const dist = Math.hypot(pest.x - x, pest.y - y);
    if (dist < bestDist) {
      best = pest;
      bestDist = dist;
    }
  }
  return best;
}

function magnetGems(run: RunState, tune: Tune, dt: number): void {
  for (const gem of run.gems) {
    gem.life -= dt;
    const dx = run.x - gem.x;
    const dy = run.y - gem.y;
    const dist = Math.hypot(dx, dy) || 1;
    if (dist <= tune.pickup) {
      gem.life = 0;
      run.honey += tune.honeyPerGem;
      run.xp += 1;
      continue;
    }
    const step = Math.min(dist, tune.pull * dt);
    gem.x += (dx / dist) * step;
    gem.y += (dy / dist) * step;
  }
  run.gems = run.gems.filter((gem) => gem.life > 0);
}

function hurtHive(run: RunState, cfg: GameConfig, dt: number): void {
  run.flash = Math.max(0, run.flash - dt);
  const reach = cfg.hive.radius + cfg.pests.radius;
  for (const pest of run.pests) {
    if (Math.hypot(pest.x - run.x, pest.y - run.y) > reach) {
      continue;
    }
    pest.alive = false;
    run.hp -= cfg.pests.touchDamage;
    run.flash = cfg.hive.hitFlashMs / 1000;
  }
  run.pests = run.pests.filter((pest) => pest.alive);
}

function fadeFx(run: RunState, dt: number): void {
  for (const sting of run.stings) {
    sting.life -= dt;
  }
  run.stings = run.stings.filter((sting) => sting.life > 0);
}
