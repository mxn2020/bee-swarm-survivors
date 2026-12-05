import type { RunState, Texts } from "../sim/types";

interface HudNodes {
  health: HTMLElement;
  time: HTMLElement;
  score: HTMLElement;
  best: HTMLElement;
  hint: HTMLElement;
  result: HTMLElement;
  title: HTMLElement;
  body: HTMLElement;
  again: HTMLButtonElement;
}

let nodes: HudNodes | null = null;
let mounted = false;

export function mountHud(texts: Texts, onAgain: () => void): void {
  if (mounted) {
    return;
  }
  mounted = true;
  const health = must("#health");
  const time = must("#time");
  const score = must("#score");
  const best = must("#best");
  const hint = must("#hint");
  const result = must("#result");
  const title = must("#result-title");
  const body = must("#result-body");
  const again = mustButton("#again");
  nodes = { health, time, score, best, hint, result, title, body, again };
  hint.textContent = `${texts.title}. ${texts.hint}`;
  again.textContent = texts.again;
  again.addEventListener("click", () => {
    onAgain();
  });
  window.setTimeout(() => {
    if (nodes) {
      nodes.hint.hidden = true;
    }
  }, 4500);
}

export function paintHud(run: RunState, best: number, texts: Texts, maxHp: number): void {
  if (!nodes) {
    return;
  }
  const secs = Math.max(0, Math.ceil(run.timeLeft));
  nodes.health.textContent = `${texts.health} ${pips(run.hp, maxHp)}`;
  nodes.time.textContent = `${texts.time} ${secs}`;
  nodes.score.textContent = `${texts.score} ${run.score}`;
  nodes.best.textContent = `${texts.best} ${best}`;
  nodes.health.classList.toggle("flash", run.hp > 0 && run.hp <= 2);
  nodes.time.classList.toggle("warn-time", !run.over && run.timeLeft <= 10);
  if (run.over) {
    nodes.hint.hidden = true;
  }
}

export function showResult(run: RunState, best: number, texts: Texts, duration: number): void {
  if (!nodes) {
    return;
  }
  const lasted = Math.max(0, Math.round(duration - run.timeLeft));
  nodes.title.textContent = run.won ? texts.win : texts.lose;
  nodes.title.classList.toggle("win", run.won);
  nodes.title.classList.toggle("lose", !run.won);
  nodes.body.textContent = `${texts.score}: ${run.score}. ${texts.best}: ${best}. ${lasted}s`;
  nodes.result.hidden = false;
  nodes.again.focus();
}

export function hideResult(): void {
  if (!nodes) {
    return;
  }
  nodes.result.hidden = true;
}

function pips(hp: number, maxHp: number): string {
  const total = Math.max(0, maxHp);
  const left = Math.max(0, Math.min(total, hp));
  let text = "";
  for (let i = 0; i < total; i += 1) {
    if (i < left) {
      text += "●";
    } else {
      text += "○";
    }
  }
  return text;
}

function must(sel: string): HTMLElement {
  const node = document.querySelector(sel);
  if (!(node instanceof HTMLElement)) {
    throw new Error(`Missing ${sel}`);
  }
  return node;
}

function mustButton(sel: string): HTMLButtonElement {
  const node = document.querySelector(sel);
  if (!(node instanceof HTMLButtonElement)) {
    throw new Error(`Missing ${sel}`);
  }
  return node;
}
