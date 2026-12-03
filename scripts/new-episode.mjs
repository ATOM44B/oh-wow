#!/usr/bin/env node
// Create a new episode file from a template.
//   npm run new -- why-the-sky-is-blue
//   npm run new -- why-the-sky-is-blue th      (Thai template)
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [id, lang = "en"] = process.argv.slice(2);
if (!id || !/^[a-z0-9-]+$/.test(id)) {
  console.error("Usage: npm run new -- <id-with-dashes> [en|th]");
  process.exit(1);
}

const dir = join(process.cwd(), "src", "episodes");
const existing = readdirSync(dir).filter((f) => f.endsWith(".json"));
const numbers = existing.map((f) => JSON.parse(readFileSync(join(dir, f), "utf8")).number);
const number = Math.max(0, ...numbers) + 1;
const file = join(dir, `${String(number).padStart(3, "0")}-${id}.json`);
if (existing.some((f) => f.endsWith(`-${id}.json`)) || existsSync(file)) {
  console.error(`Episode "${id}" already exists.`);
  process.exit(1);
}

const themes = ["sunset", "ocean", "lime", "grape", "candy"];
const th = lang === "th";
const episode = {
  id,
  number,
  language: th ? "th" : "en",
  theme: themes[number % themes.length],
  kicker: th ? "รู้หรือไม่?" : "Did you know?",
  hook: th ? "ประโยคเปิดที่ทำให้*หยุดเลื่อน*" : "A scroll-stopping hook with a *highlight*",
  emoji: "🤯",
  beats: [
    { text: th ? "เรื่องที่ 1" : "First beat: set up the everyday thing.", emoji: "👀" },
    { text: th ? "เรื่องที่ 2" : "Second beat: the *surprising* reason.", emoji: "💡" },
    { text: th ? "เรื่องที่ 3" : "Third beat: the detail that makes it click.", emoji: "✨" },
  ],
  reveal: th ? "ประโยค Oh Wow! ปิดท้าย" : "The *Oh Wow!* payoff line.",
  handle: "@ohwow",
  source: "",
  sfx: true,
  caption: "#ohwow #didyouknow",
};

writeFileSync(file, JSON.stringify(episode, null, 2) + "\n");
console.log(`Created ${file}\nOpen the Studio with: npm run dev`);
