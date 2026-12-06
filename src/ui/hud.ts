import type { RunState, Texts } from "../sim/types";

interface TopNodes {
  health: HTMLElement;
  time: HTMLElement;
  score: HTMLElement;
  honey: HTMLElement;
  best: HTMLElement;
}

let top: TopNodes | null = null;

export function paintHud(run: RunState, best: number, honey: number, texts: Texts, maxHp: number): void {
  const nodes = topNodes();
  const secs = Math.max(0, Math.ceil(run.timeLeft));
  const hp = Math.max(0, run.hp);
  nodes.health.textContent = `${texts.health} ${hp}/${maxHp}`;
  nodes.time.textContent = `${texts.time} ${secs}`;
  nodes.score.textContent = `${texts.score} ${run.score}`;
  nodes.honey.textContent = `${texts.honey} ${honey}`;
  nodes.best.textContent = `${texts.best} ${best}`;
  nodes.health.classList.toggle("flash", hp > 0 && hp <= 2);
  nodes.time.classList.toggle("warn-time", !run.over && run.timeLeft > 0 && run.timeLeft <= 10);
}

function topNodes(): TopNodes {
  if (top) {
    return top;
  }
  top = {
    health: must("#health"),
    time: must("#time"),
    score: must("#score"),
    honey: must("#honey"),
    best: must("#best"),
  };
  return top;
}

function must(sel: string): HTMLElement {
  const node = document.querySelector(sel);
  if (!(node instanceof HTMLElement)) {
    throw new Error(`Missing ${sel}`);
  }
  return node;
}
