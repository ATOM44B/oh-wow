// Every *.json file in this folder becomes an episode automatically.
// Add a new file (or run `npm run new -- my-fact-id`) and it shows up in the Studio.
import { episodeSchema, type Episode } from "../schema";

const ctx = require.context("./", false, /\.json$/);

export const episodes: Episode[] = ctx
  .keys()
  .map((key) => {
    const raw = ctx(key) as { default?: unknown } | unknown;
    const data = (raw as { default?: unknown }).default ?? raw;
    const parsed = episodeSchema.safeParse(data);
    if (!parsed.success) {
      throw new Error(`Episode ${key} is invalid:\n${parsed.error.message}`);
    }
    return parsed.data;
  })
  .sort((a, b) => a.number - b.number);
