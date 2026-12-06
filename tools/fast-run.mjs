import { createRequire } from "node:module";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const require = createRequire(import.meta.url);
const esbuild = require("esbuild");
const entry = fileURLToPath(new URL("../src/sim/headless.ts", import.meta.url));
const dir = mkdtempSync(join(tmpdir(), "bee-fast-"));
const outfile = join(dir, "headless.mjs");

try {
  await esbuild.build({
    entryPoints: [entry],
    bundle: true,
    format: "esm",
    platform: "neutral",
    outfile,
    logLevel: "silent",
  });
  const sim = await import(pathToFileURL(outfile).href);
  const runs = Number(process.argv[2] || 24);
  const rows = sim.runPolicies(runs, 20261206);
  for (const row of rows) {
    const rate = row.runs ? Math.round((row.wins / row.runs) * 100) : 0;
    const early = row.runs ? Math.round((row.first60 / row.runs) * 100) : 0;
    const honey = row.runs ? Math.round(row.honey / row.runs) : 0;
    const score = row.runs ? Math.round(row.score / row.runs) : 0;
    const time = row.runs ? Math.round(row.time / row.runs) : 0;
    console.log(
      `level ${row.level} ${row.policy} runs ${row.runs} wins ${row.wins} winRate ${rate} first60 ${early} avgHoney ${honey} avgScore ${score} avgTime ${time}`,
    );
  }
  const cost = sim.cheapestCost();
  console.log(`cheapest cost ${cost} start honey 0 affordable ${cost > 0 ? "no" : "yes"}`);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
