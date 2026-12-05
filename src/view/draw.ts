import Phaser from "phaser";
import type { GameConfig, RunState } from "../sim/types";

interface Bloom {
  x: number;
  y: number;
  tint: number;
}

const blooms: Bloom[] = [];

export function paintField(gfx: Phaser.GameObjects.Graphics, width: number, height: number): void {
  ensureBlooms();
  gfx.clear();
  gfx.fillStyle(0x8ed06a, 1);
  gfx.fillRect(0, 0, width, height);
  gfx.fillStyle(0x74c256, 1);
  gfx.fillCircle(width * 0.15, height * 0.22, Math.min(width, 420) * 0.28);
  gfx.fillCircle(width * 0.92, height * 0.78, Math.min(width, 420) * 0.34);
  gfx.fillStyle(0x9adf78, 1);
  gfx.fillCircle(width * 0.72, height * 0.12, Math.min(width, 420) * 0.16);
  for (const bloom of blooms) {
    drawBloom(gfx, bloom.x * width, bloom.y * height, bloom.tint);
  }
}

function ensureBlooms(): void {
  if (blooms.length > 0) {
    return;
  }
  const tints = [0xfff6cf, 0xffc2d6, 0xffffff];
  for (let i = 0; i < 18; i += 1) {
    const tint = tints[i % tints.length] ?? 0xffffff;
    blooms.push({
      x: Math.random(),
      y: Math.random(),
      tint,
    });
  }
}

function drawBloom(gfx: Phaser.GameObjects.Graphics, x: number, y: number, tint: number): void {
  gfx.fillStyle(tint, 1);
  gfx.fillCircle(x - 4, y, 4);
  gfx.fillCircle(x + 4, y, 4);
  gfx.fillCircle(x, y - 4, 4);
  gfx.fillCircle(x, y + 4, 4);
  gfx.fillStyle(0xf0b429, 1);
  gfx.fillCircle(x, y, 3);
}

export function drawWorld(gfx: Phaser.GameObjects.Graphics, run: RunState, cfg: GameConfig): void {
  gfx.clear();
  gfx.lineStyle(2, 0xf6e7a4, 0.4);
  gfx.strokeCircle(run.x, run.y, cfg.bees.orbit);
  drawPests(gfx, run, cfg);
  drawStings(gfx, run);
  drawHive(gfx, run, cfg);
  drawBees(gfx, run);
}

function drawPests(gfx: Phaser.GameObjects.Graphics, run: RunState, cfg: GameConfig): void {
  for (const pest of run.pests) {
    gfx.fillStyle(0x000000, 0.15);
    gfx.fillCircle(pest.x + 2, pest.y + 3, cfg.pests.radius);
    gfx.lineStyle(2, 0x3d2718, 1);
    gfx.lineBetween(pest.x - 6, pest.y, pest.x - 13, pest.y - 7);
    gfx.lineBetween(pest.x - 6, pest.y, pest.x - 13, pest.y + 7);
    gfx.lineBetween(pest.x + 6, pest.y, pest.x + 13, pest.y - 7);
    gfx.lineBetween(pest.x + 6, pest.y, pest.x + 13, pest.y + 7);
    gfx.fillStyle(0x6d4428, 1);
    gfx.fillCircle(pest.x, pest.y, cfg.pests.radius);
    gfx.fillStyle(0xc46a32, 1);
    gfx.fillCircle(pest.x - 3, pest.y - 2, 3);
  }
}

function drawStings(gfx: Phaser.GameObjects.Graphics, run: RunState): void {
  for (const sting of run.stings) {
    const alpha = Math.max(0, sting.life * 4);
    const radius = 8 + (0.22 - sting.life) * 36;
    gfx.lineStyle(2, 0xfff7cf, alpha);
    gfx.strokeCircle(sting.x, sting.y, radius);
  }
}

function drawHive(gfx: Phaser.GameObjects.Graphics, run: RunState, cfg: GameConfig): void {
  const blink = run.flash > 0 && Math.floor(run.flash * 18) % 2 === 0;
  gfx.fillStyle(0x000000, 0.14);
  gfx.fillCircle(run.x + 3, run.y + 6, cfg.hive.radius);
  gfx.fillStyle(blink ? 0xd23b55 : 0xe7a31a, 1);
  gfx.fillCircle(run.x, run.y, cfg.hive.radius);
  gfx.fillStyle(0xffe08a, 1);
  gfx.fillCircle(run.x - 7, run.y - 6, cfg.hive.radius * 0.42);
  gfx.fillStyle(0x5c3b16, 1);
  gfx.fillCircle(run.x, run.y + 4, cfg.hive.radius * 0.28);
}

function drawBees(gfx: Phaser.GameObjects.Graphics, run: RunState): void {
  for (const bee of run.bees) {
    gfx.fillStyle(0xffffff, 0.9);
    gfx.fillCircle(bee.x - 5, bee.y - 5, 4);
    gfx.fillCircle(bee.x + 3, bee.y - 5, 3);
    gfx.fillStyle(0xf6c431, 1);
    gfx.fillCircle(bee.x, bee.y, 7);
    gfx.fillStyle(0x242424, 1);
    gfx.fillCircle(bee.x + 1, bee.y, 2);
    gfx.fillCircle(bee.x + 6, bee.y, 1.6);
  }
}
