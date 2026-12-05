export interface Intent {
  x: number;
  y: number;
}

export interface HiveConfig {
  speed: number;
  radius: number;
  health: number;
  hitFlash: number;
}

export interface BeeConfig {
  count: number;
  orbit: number;
  orbitSpeed: number;
  stingRange: number;
  stingCooldown: number;
}

export interface PestConfig {
  maxAlive: number;
  spawnEvery: number;
  speed: number;
  radius: number;
  touchDamage: number;
}

export interface GameConfig {
  durationSec: number;
  hive: HiveConfig;
  bees: BeeConfig;
  pests: PestConfig;
}

export interface Texts {
  title: string;
  hint: string;
  score: string;
  time: string;
  health: string;
  best: string;
  win: string;
  lose: string;
  again: string;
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
}

export interface StingFx {
  x: number;
  y: number;
  life: number;
}

export interface RunState {
  x: number;
  y: number;
  hp: number;
  timeLeft: number;
  score: number;
  over: boolean;
  won: boolean;
  flash: number;
  bees: Bee[];
  pests: Pest[];
  stings: StingFx[];
  spawnAcc: number;
  width: number;
  height: number;
}
