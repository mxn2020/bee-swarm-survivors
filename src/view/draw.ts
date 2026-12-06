import Phaser from "phaser";
import type { GameConfig, RunState } from "../sim/types";

export function drawWorld(gfx: Phaser.GameObjects.Graphics, run: RunState, cfg: GameConfig): void {
  gfx.clear();
  gfx.lineStyle(2, 0xf6e7a4, 0.35);
  gfx.strokeCircle(run.x, run.y, cfg.bees.orbit);
  drawGems(gfx, run);
  drawPests(gfx, run, cfg);
  drawStings(gfx, run);
  drawHive(gfx, run, cfg);
  drawBees(gfx, run);
}

function drawGems(gfx: Phaser.GameObjects.Graphics, run: RunState): void {
  for (const gem of run.gems) {
    gfx.fillStyle(0xfff1a8, 1);
    gfx.fillTriangle(gem.x, gem.y - 7, gem.x + 6, gem.y, gem.x, gem.y + 7);
    gfx.fillTriangle(gem.x, gem.y - 7, gem.x - 6, gem.y, gem.x, gem.y + 7);
    gfx.fillStyle(0xf0b429, 1);
    gfx.fillCircle(gem.x, gem.y, 2);
  }
}

function drawPests(gfx: Phaser.GameObjects.Graphics, run: RunState, cfg: GameConfig): void {
  for (const pest of run.pests) {
    const radius = cfg.pests.radius + (pest.hit > 0 ? 2 : 0);
    const body = pest.maxHp > 1 ? 0x8a3b2a : 0x6d4428;
    gfx.fillStyle(0x000000, 0.16);
    gfx.fillCircle(pest.x + 2, pest.y + 4, radius);
    gfx.lineStyle(2, 0x3d2718, 1);
    gfx.lineBetween(pest.x - 8, pest.y - 2, pest.x - 16, pest.y - 8);
    gfx.lineBetween(pest.x - 8, pest.y + 2, pest.x - 16, pest.y + 6);
    gfx.lineBetween(pest.x + 8, pest.y - 2, pest.x + 16, pest.y - 8);
    gfx.lineBetween(pest.x + 8, pest.y + 2, pest.x + 16, pest.y + 6);
    gfx.fillStyle(pest.hit > 0 ? 0xfff4ea : body, 1);
    gfx.fillCircle(pest.x, pest.y, radius);
    gfx.fillStyle(0xc46a32, 1);
    gfx.fillCircle(pest.x - 4, pest.y - 3, 3);
    gfx.fillCircle(pest.x + 4, pest.y - 1, 2);
    gfx.fillStyle(0x24160f, 1);
    gfx.fillCircle(pest.x + radius * 0.4, pest.y - 1, 1.4);
    if (pest.maxHp > 1) {
      gfx.fillStyle(0xf2d48a, 1);
      gfx.fillTriangle(pest.x + 2, pest.y - radius, pest.x + 10, pest.y - radius - 8, pest.x + 8, pest.y - 2);
    }
  }
}

function drawStings(gfx: Phaser.GameObjects.Graphics, run: RunState): void {
  for (const sting of run.stings) {
    const alpha = Math.max(0, Math.min(1, sting.life * 5));
    const radius = 6 + (0.22 - sting.life) * 40;
    gfx.lineStyle(2, 0xfff7cf, alpha);
    gfx.strokeCircle(sting.x, sting.y, Math.max(4, radius));
  }
}

function drawHive(gfx: Phaser.GameObjects.Graphics, run: RunState, cfg: GameConfig): void {
  const blink = run.flash > 0 && Math.floor(run.flash * 18) % 2 === 0;
  const radius = cfg.hive.radius;
  gfx.fillStyle(0x000000, 0.14);
  gfx.fillCircle(run.x + 3, run.y + 6, radius);
  gfx.fillStyle(blink ? 0xd23b55 : 0xe7a31a, 1);
  gfx.fillCircle(run.x, run.y, radius);
  gfx.fillStyle(0xc47b12, 1);
  gfx.fillRect(run.x - radius * 0.7, run.y - 3, radius * 1.4, 4);
  gfx.fillStyle(0xffe08a, 1);
  gfx.fillCircle(run.x - 7, run.y - 6, radius * 0.36);
  gfx.fillStyle(0xfff4c2, 1);
  gfx.fillTriangle(run.x - 12, run.y - 16, run.x - 4, run.y - 30, run.x + 2, run.y - 16);
  gfx.fillTriangle(run.x - 2, run.y - 16, run.x + 8, run.y - 32, run.x + 14, run.y - 16);
  gfx.fillStyle(0x5c3b16, 1);
  gfx.fillCircle(run.x, run.y + 6, radius * 0.22);
}

function drawBees(gfx: Phaser.GameObjects.Graphics, run: RunState): void {
  for (const bee of run.bees) {
    const flap = Math.sin(bee.angle * 8) * 2;
    gfx.fillStyle(0xffffff, 0.92);
    gfx.fillCircle(bee.x - 6, bee.y - 6 + flap, 4);
    gfx.fillCircle(bee.x + 5, bee.y - 6 - flap, 3.4);
    gfx.fillStyle(0xf6c431, 1);
    gfx.fillCircle(bee.x, bee.y, 7);
    gfx.fillStyle(0x242424, 1);
    gfx.fillRect(bee.x - 1, bee.y - 5, 3, 10);
    gfx.fillCircle(bee.x + 6, bee.y, 1.5);
    gfx.fillStyle(0xfff6cf, 1);
    gfx.fillCircle(bee.x - 2, bee.y - 1, 1.2);
  }
}
