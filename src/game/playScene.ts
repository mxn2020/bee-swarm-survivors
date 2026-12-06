import Phaser from "phaser";
import { gameConfig, economy, texts } from "../sim/config";
import { stepRun } from "../sim/combat";
import { applyPick } from "../sim/offer";
import { moveBees, moveHive, resizeRun } from "../sim/run";
import { loadSave, toggleMuted } from "../sim/save";
import type { Phase, PickId, RunState, Tune, UpgradeId } from "../sim/types";
import { mountCards, paintMute, showHint, syncCards, syncPause } from "../ui/cards";
import { paintHud } from "../ui/hud";
import { bindInput, sampleIntent, takeRestart } from "../ui/input";
import { drawWorld } from "../view/draw";
import { paintField } from "../view/field";
import { buyUpgrade, finishRound, noteHide, previewRound, startRound } from "./flow";

export class PlayScene extends Phaser.Scene {
  private bg!: Phaser.GameObjects.Graphics;
  private gfx!: Phaser.GameObjects.Graphics;
  private run!: RunState;
  private tune!: Tune;
  private phase: Phase = "gate";
  private paused = false;
  private ended = false;
  private bank = 0;
  private best = 0;

  constructor() {
    super("play");
  }

  create(): void {
    this.bg = this.add.graphics();
    this.gfx = this.add.graphics();
    this.sound.pauseOnBlur = true;
    const opened = previewRound(this.viewWidth(), this.viewHeight());
    this.run = opened.run;
    this.tune = opened.tune;
    this.bank = opened.bank;
    this.best = opened.best;
    paintField(this.bg, this.run.width, this.run.height);
    bindInput(this.game.canvas);
    mountCards({
      onStart: () => this.begin(),
      onAgain: () => this.begin(),
      onPick: (id) => this.onPick(id),
      onBuy: (id) => this.onBuy(id),
      onMute: () => this.onMute(),
    });
    paintMute(loadSave().muted);
    this.sound.mute = loadSave().muted;
    syncCards(this.phase, this.run, this.best, this.bank);
    this.scale.on("resize", this.onResize, this);
    document.addEventListener("visibilitychange", () => this.onVis());
    window.addEventListener("blur", () => this.onBlur());
    window.addEventListener("focus", () => this.onFocus());
    window.addEventListener("pagehide", () => noteHide(this.run, this.phase));
    this.paint();
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    if (takeRestart() && this.phase === "over") {
      this.begin();
    }
    if (this.phase === "gate") {
      const intent = sampleIntent(this.run.x, this.run.y, this.game.canvas);
      moveHive(this.run, intent, this.tune, gameConfig, dt);
      moveBees(this.run, this.tune, dt);
    } else if (this.phase === "play" && !this.paused) {
      const intent = sampleIntent(this.run.x, this.run.y, this.game.canvas);
      const signal = stepRun(this.run, intent, gameConfig, economy, this.tune, dt);
      if (this.run.over) {
        this.endRound();
      } else if (signal === "offer") {
        this.phase = "offer";
        syncCards(this.phase, this.run, this.best, this.shownHoney());
      }
    }
    drawWorld(this.gfx, this.run, gameConfig);
    this.paint();
  }

  private begin(): void {
    const opened = startRound(this.viewWidth(), this.viewHeight());
    this.run = opened.run;
    this.tune = opened.tune;
    this.bank = opened.bank;
    this.best = opened.best;
    this.phase = "play";
    this.paused = false;
    this.ended = false;
    syncPause(false);
    syncCards(this.phase, this.run, this.best, this.bank);
    showHint();
    paintField(this.bg, this.run.width, this.run.height);
  }

  private endRound(): void {
    if (this.ended) {
      return;
    }
    this.ended = true;
    const save = finishRound(this.run);
    this.best = save.bestScore;
    this.bank = save.honey;
    this.phase = "over";
    syncPause(false);
    syncCards(this.phase, this.run, this.best, this.bank);
  }

  private onPick(id: PickId): void {
    if (this.phase !== "offer") {
      return;
    }
    applyPick(this.run, this.tune, id, gameConfig, economy);
    this.phase = "play";
    syncCards(this.phase, this.run, this.best, this.shownHoney());
  }

  private onBuy(id: UpgradeId): void {
    if (this.phase !== "over") {
      return;
    }
    const save = buyUpgrade(id);
    if (!save) {
      return;
    }
    this.bank = save.honey;
    this.best = save.bestScore;
    syncCards(this.phase, this.run, this.best, this.bank);
  }

  private onMute(): void {
    const muted = toggleMuted();
    this.sound.mute = muted;
    paintMute(muted);
  }

  private onResize(size: Phaser.Structs.Size): void {
    if (!this.run || !this.bg) {
      return;
    }
    resizeRun(this.run, size.width, size.height);
    paintField(this.bg, size.width, size.height);
  }

  private onVis(): void {
    if (document.hidden) {
      this.onBlur();
      return;
    }
    this.onFocus();
  }

  private onBlur(): void {
    if (this.phase !== "play") {
      return;
    }
    this.paused = true;
    syncPause(true);
  }

  private onFocus(): void {
    if (document.hidden) {
      return;
    }
    this.paused = false;
    syncPause(false);
  }

  private paint(): void {
    paintHud(this.run, this.best, this.shownHoney(), texts, gameConfig.hive.health);
  }

  private shownHoney(): number {
    if (this.phase === "over") {
      return this.bank;
    }
    return this.bank + this.run.honey;
  }

  private viewWidth(): number {
    return this.scale.width > 0 ? this.scale.width : Math.max(320, window.innerWidth);
  }

  private viewHeight(): number {
    return this.scale.height > 0 ? this.scale.height : Math.max(480, window.innerHeight);
  }
}
