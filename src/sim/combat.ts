import { moveBees, moveHive } from "./run";
import type { GameConfig, Intent, Pest, RunState } from "./types";

export function stepRun(run: RunState, intent: Intent, cfg: GameConfig, dt: number): void {
  if (run.over) {
    return;
  }
  fadeStings(run, dt);
  moveHive(run, intent, cfg, dt);
  moveBees(run, cfg, dt);
  spawnPests(run, cfg, dt);
  movePests(run, cfg, dt);
  stingPests(run, cfg, dt);
  hurtHive(run, cfg, dt);
  run.timeLeft -= dt;
  if (run.hp <= 0) {
    run.hp = 0;
    run.over = true;
    run.won = false;
    return;
  }
  if (run.timeLeft <= 0) {
    run.timeLeft = 0;
    run.over = true;
    run.won = true;
  }
}

function spawnPests(run: RunState, cfg: GameConfig, dt: number): void {
  const done = 1 - run.timeLeft / cfg.durationSec;
  const every = cfg.pests.spawnEvery * (1 - done * 0.48);
  run.spawnAcc += dt;
  if (run.pests.length >= cfg.pests.maxAlive) {
    if (run.spawnAcc > every) {
      run.spawnAcc = every;
    }
    return;
  }
  if (run.spawnAcc < every) {
    return;
  }
  run.spawnAcc = 0;
  const spot = edgePoint(run.width, run.height);
  run.pests.push({
    x: spot.x,
    y: spot.y,
    wobble: Math.random() * Math.PI * 2,
    alive: true,
  });
}

function edgePoint(width: number, height: number): { x: number; y: number } {
  const edge = Math.floor(Math.random() * 4);
  if (edge === 0) {
    return { x: Math.random() * width, y: -16 };
  }
  if (edge === 1) {
    return { x: width + 16, y: Math.random() * height };
  }
  if (edge === 2) {
    return { x: Math.random() * width, y: height + 16 };
  }
  return { x: -16, y: Math.random() * height };
}

function movePests(run: RunState, cfg: GameConfig, dt: number): void {
  const done = Math.max(0, 1 - run.timeLeft / cfg.durationSec);
  const speed = cfg.pests.speed * (1 + done * 0.65);
  for (const pest of run.pests) {
    const dx = run.x - pest.x;
    const dy = run.y - pest.y;
    const dist = Math.hypot(dx, dy) || 1;
    pest.wobble += dt * 2.4;
    const side = Math.sin(pest.wobble) * cfg.pests.speed * 0.35;
    const px = -dy / dist;
    const py = dx / dist;
    pest.x += (dx / dist) * speed * dt + px * side * dt;
    pest.y += (dy / dist) * speed * dt + py * side * dt;
  }
}

function stingPests(run: RunState, cfg: GameConfig, dt: number): void {
  const reach = cfg.bees.stingRange + cfg.pests.radius;
  for (const bee of run.bees) {
    bee.cooldown = Math.max(0, bee.cooldown - dt);
    if (bee.cooldown > 0) {
      continue;
    }
    const pest = nearestPest(run.pests, bee.x, bee.y, reach);
    if (!pest) {
      continue;
    }
    pest.alive = false;
    run.score += 1;
    bee.cooldown = cfg.bees.stingCooldown;
    bee.x = pest.x;
    bee.y = pest.y;
    run.stings.push({ x: pest.x, y: pest.y, life: 0.22 });
  }
  run.pests = run.pests.filter((pest) => pest.alive);
  if (run.stings.length > 20) {
    run.stings.splice(0, run.stings.length - 20);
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

function hurtHive(run: RunState, cfg: GameConfig, dt: number): void {
  run.flash = Math.max(0, run.flash - dt);
  const reach = cfg.hive.radius + cfg.pests.radius;
  for (const pest of run.pests) {
    const dist = Math.hypot(pest.x - run.x, pest.y - run.y);
    if (dist > reach) {
      continue;
    }
    pest.alive = false;
    run.hp -= cfg.pests.touchDamage;
    run.flash = cfg.hive.hitFlash;
  }
  run.pests = run.pests.filter((pest) => pest.alive);
}

function fadeStings(run: RunState, dt: number): void {
  for (const sting of run.stings) {
    sting.life -= dt;
  }
  run.stings = run.stings.filter((sting) => sting.life > 0);
}
