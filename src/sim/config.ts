import rawEconomy from "../../config/economy.json";
import rawGame from "../../config/game.json";
import rawTexts from "../../config/texts_en.json";
import type { Economy, GameConfig, Texts } from "./types";

export const gameConfig: GameConfig = rawGame;
export const economy: Economy = rawEconomy;
export const texts: Texts = rawTexts;
