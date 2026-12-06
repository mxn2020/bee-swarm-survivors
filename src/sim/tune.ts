import type { Bonus, Economy, GameConfig, Ranks, Tune, Wave } from "./types";

export const ZERO_BONUS: Bonus = {
  bonusDamage: 0,
  bonusRateMs: 0,
  bonusSpeed: 0,
  bonusBees: 0,
};

export function emptyRanks(): Ranks {
  return { sting: 0, rate: 0, speed: 0, swarm: 0 };
}

export function makeTune(cfg: GameConfig, eco: Economy, ranks: Ranks, bonus: Bonus): Tune {
  const cooldownMs = Math.max(
    eco.minCooldownMs,
    cfg.bees.stingCooldownMs - ranks.rate * eco.upgrades.rate.perRank - bonus.bonusRateMs,
  );
  return {
    speed: cfg.hive.speed + ranks.speed * eco.upgrades.speed.perRank + bonus.bonusSpeed,
    cooldown: cooldownMs / 1000,
    damage: eco.baseDamage + ranks.sting * eco.upgrades.sting.perRank + bonus.bonusDamage,
    bees: cfg.bees.count + ranks.swarm * eco.upgrades.swarm.perRank + bonus.bonusBees,
    stingRange: cfg.bees.stingRange,
    orbit: cfg.bees.orbit,
    orbitSpeed: cfg.bees.orbitSpeedMilli / 1000,
    pickup: cfg.gems.pickup,
    pull: cfg.gems.pull,
    honeyPerGem: eco.honeyPerGem,
    gemLife: cfg.gems.lifeSec,
  };
}

export function waveAt(eco: Economy, elapsed: number): Wave | null {
  let current: Wave | null = null;
  for (const wave of eco.waves) {
    if (elapsed >= wave.atSec) {
      current = wave;
    }
  }
  return current;
}
