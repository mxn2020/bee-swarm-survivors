import Phaser from "phaser";
import { gameConfig, texts } from "../sim/config";
import { stepRun } from "../sim/combat";
import { createRun, resizeRun } from "../sim/run";
import { commitRun, loadSave, rememberBest } from "../sim/save";
import type { RunState } from "../sim/types";
import { hideResult, mountHud, paintHud, showResult } from "../ui/hud";
import { bindInput, sampleIntent, takeRestart } from "../ui/input";
import { drawWorld, paintField } from "../view/draw";

export class PlayScene extends Phaser.Scene {
  private bg!: Phaser.GameObjects.Graphics;
  private gfx!: Phaser.GameObjects.Graphics;
  private run!: RunState;
  private best = 0;
  private stored = false;

  constructor() {
    super("play");
  }

  create(): void {
    this.bg = this.add.graphics();
    this.gfx = this.add.graphics();
    this.best = loadSave().bestScore;
    const width = this.viewWidth();
    const height = this.viewHeight();
    this.run = createRun(gameConfig, width, height);
    paintField(this.bg, width, height);
    mountHud(texts, () => {
      this.restart();
    });
    bindInput(this.game.canvas);
    this.scale.on("resize", this.onResize, this);
    window.addEventListener("pagehide", () => {
      this.onHide();
    });
    this.paint();
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    const again = takeRestart();
    const intent = sampleIntent(this.run.x, this.run.y, this.game.canvas);
    if (!this.run.over) {
      stepRun(this.run, intent, gameConfig, dt);
    }
    drawWorld(this.gfx, this.run, gameConfig);
    this.paint();
    if (!this.run.over) {
      return;
    }
    this.finish();
    if (again) {
      this.restart();
    }
  }

  private onResize(size: Phaser.Structs.Size): void {
    if (!this.run || !this.bg) {
      return;
    }
    resizeRun(this.run, size.width, size.height);
    paintField(this.bg, size.width, size.height);
  }

  private onHide(): void {
    if (this.run.over) {
      this.finish();
      return;
    }
    rememberBest(this.run.score);
  }

  private viewWidth(): number {
    if (this.scale.width > 0) {
      return this.scale.width;
    }
    return Math.max(320, window.innerWidth);
  }

  private viewHeight(): number {
    if (this.scale.height > 0) {
      return this.scale.height;
    }
    return Math.max(480, window.innerHeight);
  }

  private paint(): void {
    const shown = Math.max(this.best, this.run.score);
    paintHud(this.run, shown, texts, gameConfig.hive.health);
  }

  private finish(): void {
    if (this.stored || !this.run.over) {
      return;
    }
    this.stored = true;
    const save = commitRun(this.run.score);
    this.best = save.bestScore;
    showResult(this.run, this.best, texts, gameConfig.durationSec);
    this.paint();
  }

  private restart(): void {
    const width = this.viewWidth();
    const height = this.viewHeight();
    this.run = createRun(gameConfig, width, height);
    this.stored = false;
    hideResult();
    paintField(this.bg, width, height);
    this.paint();
  }
}
