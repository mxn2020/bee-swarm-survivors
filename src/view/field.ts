import Phaser from "phaser";

interface Spot {
  x: number;
  y: number;
  kind: number;
  tint: number;
  size: number;
}

const spots: Spot[] = [];

export function paintField(gfx: Phaser.GameObjects.Graphics, width: number, height: number): void {
  ensureSpots();
  gfx.clear();
  gfx.fillStyle(0x8ed06a, 1);
  gfx.fillRect(0, 0, width, height);
  gfx.fillStyle(0x74c256, 1);
  gfx.fillCircle(width * 0.16, height * 0.2, Math.min(width, 520) * 0.22);
  gfx.fillCircle(width * 0.9, height * 0.82, Math.min(width, 520) * 0.28);
  gfx.fillStyle(0xc6b06a, 0.55);
  gfx.fillCircle(width * 0.48, height * 0.62, Math.min(width, height) * 0.16);
  gfx.fillCircle(width * 0.62, height * 0.72, Math.min(width, height) * 0.1);
  for (const spot of spots) {
    drawSpot(gfx, spot.x * width, spot.y * height, spot);
  }
}

function ensureSpots(): void {
  if (spots.length > 0) {
    return;
  }
  const rng = makeRng(49);
  const tints = [0xfff6cf, 0xffc2d6, 0xffffff, 0xf7d36a];
  for (let i = 0; i < 28; i += 1) {
    spots.push({
      x: 0.06 + rng() * 0.88,
      y: 0.08 + rng() * 0.84,
      kind: i % 3,
      tint: tints[i % tints.length] ?? 0xffffff,
      size: 6 + Math.floor(rng() * 6),
    });
  }
}

function drawSpot(gfx: Phaser.GameObjects.Graphics, x: number, y: number, spot: Spot): void {
  if (spot.kind === 0) {
    gfx.lineStyle(2, 0x3c8a34, 0.9);
    gfx.lineBetween(x, y, x - 3, y - spot.size);
    gfx.lineBetween(x, y, x + 3, y - spot.size - 2);
    return;
  }
  const tint = spot.tint;
  gfx.fillStyle(tint, 1);
  for (let i = 0; i < 5; i += 1) {
    const angle = (Math.PI * 2 * i) / 5 - Math.PI / 2;
    const next = angle + 0.55;
    gfx.fillTriangle(
      x,
      y,
      x + Math.cos(angle) * spot.size,
      y + Math.sin(angle) * spot.size,
      x + Math.cos(next) * spot.size * 0.35,
      y + Math.sin(next) * spot.size * 0.35,
    );
  }
  gfx.fillStyle(spot.kind === 1 ? 0xf0b429 : 0xff8fb8, 1);
  gfx.fillCircle(x, y, spot.size * 0.28);
}

function makeRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}
