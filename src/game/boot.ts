import Phaser from "phaser";
import { PlayScene } from "./playScene";

export function bootGame(): Phaser.Game {
  return new Phaser.Game({
    type: Phaser.AUTO,
    parent: "view",
    backgroundColor: "#8ed06a",
    banner: false,
    audio: {
      noAudio: true,
    },
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: Math.max(320, window.innerWidth),
      height: Math.max(480, window.innerHeight),
    },
    scene: [PlayScene],
  });
}
