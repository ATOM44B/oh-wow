#!/usr/bin/env node
// Render Oh Wow! episodes.
//   npm run render -- fuel-door-arrow          one episode → out/fuel-door-arrow.mp4
//   npm run render -- fuel-door-arrow onion-tears
//   npm run render:all                          every episode
//   npm run still -- fuel-door-arrow            cover image → out/fuel-door-arrow.png
//   add --thumbnail to also render covers when rendering videos
import { spawnSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const args = process.argv.slice(2);
const flags = new Set(args.filter((a) => a.startsWith("--")));
let ids = args.filter((a) => !a.startsWith("--"));

const dir = join(process.cwd(), "src", "episodes");
const all = readdirSync(dir)
  .filter((f) => f.endsWith(".json"))
  .map((f) => JSON.parse(readFileSync(join(dir, f), "utf8")).id);

if (flags.has("--all") || ids.length === 0) {
  if (ids.length === 0 && !flags.has("--all")) {
    console.log("No episode given. Available episodes:\n  " + all.join("\n  "));
    console.log("\nUsage: npm run render -- <id>   or   npm run render:all");
    process.exit(0);
  }
  ids = all;
}

const unknown = ids.filter((id) => !all.includes(id));
if (unknown.length) {
  console.error(`Unknown episode(s): ${unknown.join(", ")}\nAvailable: ${all.join(", ")}`);
  process.exit(1);
}

const run = (cmdArgs) => {
  const r = spawnSync("npx", ["remotion", ...cmdArgs], { stdio: "inherit", shell: process.platform === "win32" });
  if (r.status !== 0) process.exit(r.status ?? 1);
};

const onlyStills = flags.has("--thumbnail") && process.env.npm_lifecycle_event === "still";

for (const id of ids) {
  if (!onlyStills) run(["render", "src/index.ts", id, `out/${id}.mp4`]);
  if (flags.has("--thumbnail")) run(["still", "src/index.ts", `${id}-thumb`, `out/${id}.png`]);
}
console.log(`\n✅ Done. Files are in ./out`);
