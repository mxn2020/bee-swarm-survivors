import { economy, texts } from "../sim/config";
import { offerChoices } from "../sim/offer";
import { loadSave } from "../sim/save";
import { costFor } from "../sim/shop";
import type { Phase, PickId, RunState, UpgradeId } from "../sim/types";

interface CardNodes {
  gate: HTMLElement;
  offer: HTMLElement;
  result: HTMLElement;
  hint: HTMLElement;
  paused: HTMLElement;
  title: HTMLElement;
  body: HTMLElement;
  offerTitle: HTMLElement;
  picks: HTMLElement;
  shop: HTMLElement;
  start: HTMLButtonElement;
  again: HTMLButtonElement;
  mute: HTMLButtonElement;
}

interface CardHooks {
  onStart: () => void;
  onAgain: () => void;
  onPick: (id: PickId) => void;
  onBuy: (id: UpgradeId) => void;
  onMute: () => void;
}

const SHOP: UpgradeId[] = ["sting", "rate", "speed", "swarm"];
let nodes: CardNodes | null = null;
let hintTimer = 0;

export function mountCards(hooks: CardHooks): void {
  if (nodes) {
    return;
  }
  nodes = {
    gate: must("#gate"),
    offer: must("#offer"),
    result: must("#result"),
    hint: must("#hint"),
    paused: must("#paused"),
    title: must("#result-title"),
    body: must("#result-body"),
    offerTitle: must("#offer-title"),
    picks: must("#offer-picks"),
    shop: must("#shop"),
    start: mustButton("#start"),
    again: mustButton("#again"),
    mute: mustButton("#mute"),
  };
  must("#gate-title").textContent = texts.title;
  must("#step1").textContent = texts.step1;
  must("#step2").textContent = texts.step2;
  must("#step3").textContent = texts.step3;
  nodes.start.textContent = texts.start;
  nodes.again.textContent = texts.again;
  nodes.offerTitle.textContent = texts.offer;
  nodes.hint.textContent = texts.hint;
  nodes.paused.textContent = texts.pause;
  nodes.start.addEventListener("click", hooks.onStart);
  nodes.again.addEventListener("click", hooks.onAgain);
  nodes.mute.addEventListener("click", hooks.onMute);
  nodes.picks.addEventListener("click", (ev) => {
    const id = pickFrom(ev);
    if (id) {
      hooks.onPick(id);
    }
  });
  nodes.shop.addEventListener("click", (ev) => {
    const id = buyFrom(ev);
    if (id) {
      hooks.onBuy(id);
    }
  });
}

export function syncCards(phase: Phase, run: RunState, best: number, honey: number): void {
  const ui = cardNodes();
  ui.gate.hidden = phase !== "gate";
  ui.offer.hidden = phase !== "offer";
  ui.result.hidden = phase !== "over";
  if (phase === "offer") {
    renderPicks(run.offersDone);
    const first = ui.picks.querySelector("button");
    if (first instanceof HTMLButtonElement) {
      first.focus();
    }
  }
  if (phase === "over") {
    ui.title.textContent = run.won ? texts.win : texts.lose;
    ui.title.classList.toggle("win", run.won);
    ui.title.classList.toggle("lose", !run.won);
    ui.body.textContent = `${texts.score} ${run.score}. ${texts.honey} ${honey}. ${texts.best} ${best}.`;
    renderShop();
    ui.again.focus();
  }
  if (phase === "gate") {
    ui.start.focus();
  }
}

export function showHint(): void {
  const ui = cardNodes();
  ui.hint.hidden = false;
  window.clearTimeout(hintTimer);
  hintTimer = window.setTimeout(() => {
    ui.hint.hidden = true;
  }, 5000);
}

export function syncPause(paused: boolean): void {
  cardNodes().paused.hidden = !paused;
}

export function paintMute(muted: boolean): void {
  const button = cardNodes().mute;
  button.textContent = muted ? texts.mute : texts.sound;
  button.setAttribute("aria-pressed", muted ? "true" : "false");
}

function renderPicks(index: number): void {
  const box = cardNodes().picks;
  box.replaceChildren();
  for (const id of offerChoices(index)) {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.pick = id;
    button.textContent = pickLabel(id);
    box.append(button);
  }
}

function renderShop(): void {
  const box = cardNodes().shop;
  const save = loadSave();
  box.replaceChildren();
  for (const id of SHOP) {
    const spec = economy.upgrades[id];
    const rank = save[id];
    const maxed = rank >= spec.maxRank;
    const cost = costFor(spec, rank);
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.buy = id;
    button.textContent = maxed ? `${shopLabel(id)} r${rank}` : `${shopLabel(id)} r${rank} · ${cost}`;
    button.disabled = maxed || save.honey < cost;
    box.append(button);
  }
}

function pickLabel(id: PickId): string {
  if (id === "damage") return texts.pickDamage;
  if (id === "rate") return texts.pickRate;
  if (id === "speed") return texts.pickSpeed;
  return texts.pickSwarm;
}

function shopLabel(id: UpgradeId): string {
  if (id === "sting") return texts.shopSting;
  if (id === "rate") return texts.shopRate;
  if (id === "speed") return texts.shopSpeed;
  return texts.shopSwarm;
}

function pickFrom(ev: Event): PickId | null {
  if (!(ev.target instanceof HTMLButtonElement)) return null;
  const id = ev.target.dataset.pick;
  if (id === "damage" || id === "rate" || id === "speed" || id === "swarm") return id;
  return null;
}

function buyFrom(ev: Event): UpgradeId | null {
  if (!(ev.target instanceof HTMLButtonElement) || ev.target.disabled) return null;
  const id = ev.target.dataset.buy;
  if (id === "sting" || id === "rate" || id === "speed" || id === "swarm") return id;
  return null;
}

function cardNodes(): CardNodes {
  if (!nodes) throw new Error("Cards are not mounted");
  return nodes;
}

function must(sel: string): HTMLElement {
  const node = document.querySelector(sel);
  if (!(node instanceof HTMLElement)) throw new Error(`Missing ${sel}`);
  return node;
}

function mustButton(sel: string): HTMLButtonElement {
  const node = document.querySelector(sel);
  if (!(node instanceof HTMLButtonElement)) throw new Error(`Missing ${sel}`);
  return node;
}
