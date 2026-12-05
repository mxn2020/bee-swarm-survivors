import type { Intent } from "../sim/types";

const keys = new Set<string>();
const stick = { active: false, x: 0, y: 0 };
const pointer = { active: false, x: 0, y: 0 };
let stickEl: HTMLElement | null = null;
let knobEl: HTMLElement | null = null;
let restartEdge = false;
const knobSize = 48;

export function bindInput(canvas: HTMLCanvasElement): void {
  const pad = document.querySelector("#stick");
  const knob = document.querySelector("#knob");
  if (!(pad instanceof HTMLElement) || !(knob instanceof HTMLElement)) {
    throw new Error("Missing stick");
  }
  stickEl = pad;
  knobEl = knob;
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);
  window.addEventListener("blur", onBlur);
  pad.addEventListener("pointerdown", onStickDown, { passive: false });
  pad.addEventListener("pointermove", onStickMove, { passive: false });
  pad.addEventListener("pointerup", onStickUp);
  pad.addEventListener("pointercancel", onStickUp);
  pad.addEventListener("contextmenu", onMenu);
  canvas.addEventListener("pointerdown", onPointDown);
  canvas.addEventListener("contextmenu", onMenu);
  window.addEventListener("pointerup", onPointUp);
  window.addEventListener("pointermove", onPointMove);
}

export function sampleIntent(hiveX: number, hiveY: number, canvas: HTMLCanvasElement): Intent {
  if (stick.active) {
    return { x: stick.x, y: stick.y };
  }
  const key = keyVector();
  if (key.x !== 0 || key.y !== 0) {
    return key;
  }
  if (!pointer.active) {
    return { x: 0, y: 0 };
  }
  const rect = canvas.getBoundingClientRect();
  const dx = pointer.x - rect.left - hiveX;
  const dy = pointer.y - rect.top - hiveY;
  const mag = Math.hypot(dx, dy);
  if (mag < 14) {
    return { x: 0, y: 0 };
  }
  return { x: dx / mag, y: dy / mag };
}

export function takeRestart(): boolean {
  const hit = restartEdge;
  restartEdge = false;
  return hit;
}

function onKeyDown(ev: KeyboardEvent): void {
  keys.add(ev.key.toLowerCase());
  keys.add(ev.code);
  if (ev.key.startsWith("Arrow")) {
    ev.preventDefault();
  }
  if (!ev.repeat && (ev.key.toLowerCase() === "r" || ev.code === "KeyR")) {
    restartEdge = true;
  }
}

function onKeyUp(ev: KeyboardEvent): void {
  keys.delete(ev.key.toLowerCase());
  keys.delete(ev.code);
}

function onBlur(): void {
  keys.clear();
  pointer.active = false;
  stick.active = false;
  resetKnob();
}

function keyVector(): Intent {
  let x = 0;
  let y = 0;
  if (held("a") || held("arrowleft") || held("ArrowLeft")) {
    x -= 1;
  }
  if (held("d") || held("arrowright") || held("ArrowRight")) {
    x += 1;
  }
  if (held("w") || held("arrowup") || held("ArrowUp")) {
    y -= 1;
  }
  if (held("s") || held("arrowdown") || held("ArrowDown")) {
    y += 1;
  }
  return { x, y };
}

function held(name: string): boolean {
  return keys.has(name);
}

function onStickDown(ev: PointerEvent): void {
  if (!stickEl) {
    return;
  }
  stickEl.setPointerCapture(ev.pointerId);
  placeStick(ev);
  ev.preventDefault();
}

function onStickMove(ev: PointerEvent): void {
  if (!stick.active) {
    return;
  }
  placeStick(ev);
  ev.preventDefault();
}

function onStickUp(ev: PointerEvent): void {
  stick.active = false;
  resetKnob();
  ev.preventDefault();
}

function placeStick(ev: PointerEvent): void {
  if (!stickEl || !knobEl) {
    return;
  }
  const rect = stickEl.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  let dx = ev.clientX - cx;
  let dy = ev.clientY - cy;
  const max = rect.width * 0.32;
  const mag = Math.hypot(dx, dy);
  if (mag > max && mag > 0) {
    dx = (dx / mag) * max;
    dy = (dy / mag) * max;
  }
  stick.x = max > 0 ? dx / max : 0;
  stick.y = max > 0 ? dy / max : 0;
  stick.active = true;
  knobEl.style.transform = "none";
  knobEl.style.left = `${rect.width / 2 + dx - knobSize / 2}px`;
  knobEl.style.top = `${rect.height / 2 + dy - knobSize / 2}px`;
}

function resetKnob(): void {
  if (!knobEl) {
    return;
  }
  knobEl.style.left = "50%";
  knobEl.style.top = "50%";
  knobEl.style.transform = "translate(-50%, -50%)";
}

function onPointDown(ev: PointerEvent): void {
  pointer.active = true;
  pointer.x = ev.clientX;
  pointer.y = ev.clientY;
}

function onPointMove(ev: PointerEvent): void {
  if (!pointer.active) {
    return;
  }
  pointer.x = ev.clientX;
  pointer.y = ev.clientY;
}

function onPointUp(): void {
  pointer.active = false;
}

function onMenu(ev: Event): void {
  ev.preventDefault();
}
