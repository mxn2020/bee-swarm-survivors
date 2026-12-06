export interface Intent {
  x: number;
  y: number;
}

export interface HiveConfig {
  speed: number;
  radius: number;
  health: number;
  hitFlashMs: number;
}

export interface BeeConfig {
  count: number;
  orbit: number;
  orbitSpeedMilli: number;
  stingRange: number;
  stingCooldownMs: number;
}

export interface PestConfig {
  radius: number;
  touchDamage: number;
}

export interface GemConfig {
  pickup: number;
  lifeSec: number;
  pull: number;
}

export interface GameConfig {
  hive: HiveConfig;
  bees: BeeConfig;
  pests: PestConfig;
  gems: GemConfig;
}

export interface Wave {
  atSec: number;
  spawnEveryMs: number;
  maxAlive: number;
  speed: number;
  hp: number;
}

export interface UpgradeSpec {
  baseCost: number;
  costStep: number;
  maxRank: number;
  perRank: number;
}

export type UpgradeId = "sting" | "rate" | "speed" | "swarm";
export type PickId = "damage" | "rate" | "speed" | "swarm";

export interface Ranks {
  sting: number;
  rate: number;
  speed: number;
  swarm: number;
}

export interface Economy {
  level: number;
  durationSec: number;
  graceSec: number;
  baseDamage: number;
  minCooldownMs: number;
  honeyPerGem: number;
  offerAtSec: number[];
  waves: Wave[];
  upgrades: Record<UpgradeId, UpgradeSpec>;
  runPicks: {
    damage: number;
    rateMs: number;
    speed: number;
    bees: number;
  };
}

export interface Texts {
  title: string;
  hint: string;
  score: string;
  time: string;
  health: string;
  best: string;
  honey: string;
  win: string;
  lose: string;
  again: string;
  start: string;
  step1: string;
  step2: string;
  step3: string;
  offer: string;
  pickDamage: string;
  pickRate: string;
  pickSpeed: string;
  pickSwarm: string;
  shopSting: string;
  shopRate: string;
  shopSpeed: string;
  shopSwarm: string;
  pause: string;
  mute: string;
  sound: string;
}

export interface Tune {
  speed: number;
  cooldown: number;
  damage: number;
  bees: number;
  stingRange: number;
  orbit: number;
  orbitSpeed: number;
  pickup: number;
  pull: number;
  honeyPerGem: number;
  gemLife: number;
}

export interface Bonus {
  bonusDamage: number;
  bonusRateMs: number;
  bonusSpeed: number;
  bonusBees: number;
}

export interface Bee {
  angle: number;
  x: number;
  y: number;
  cooldown: number;
}

export interface Pest {
  x: number;
  y: number;
  wobble: number;
  alive: boolean;
  hp: number;
  maxHp: number;
  hit: number;
}

export interface Gem {
  x: number;
  y: number;
  life: number;
}

export interface StingFx {
  x: number;
  y: number;
  life: number;
}

export interface RunState extends Bonus {
  x: number;
  y: number;
  hp: number;
  timeLeft: number;
  elapsed: number;
  score: number;
  honey: number;
  xp: number;
  over: boolean;
  won: boolean;
  flash: number;
  offersDone: number;
  ranks: Ranks;
  bees: Bee[];
  pests: Pest[];
  gems: Gem[];
  stings: StingFx[];
  spawnAcc: number;
  width: number;
  height: number;
}

export type Phase = "gate" | "play" | "offer" | "over";
export type StepSignal = "play" | "offer" | "over";
