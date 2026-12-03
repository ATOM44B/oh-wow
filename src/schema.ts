import { z } from "zod";
import { zColor } from "@remotion/zod-types";
import { THEME_NAMES } from "./theme";

export const beatSchema = z.object({
  /** One short sentence. Wrap words in *asterisks* to highlight them. */
  text: z.string().min(1),
  /** Optional big emoji shown above the text. */
  emoji: z.string().optional(),
  /** Optional override for how long this beat stays on screen. */
  seconds: z.number().min(1).max(10).optional(),
});

export const episodeSchema = z.object({
  /** URL-safe id, also the composition id and output filename. */
  id: z.string().regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers and dashes"),
  number: z.number().int().min(1),
  language: z.enum(["en", "th"]).default("en"),
  theme: z.enum(THEME_NAMES).default("sunset"),
  /** Optional custom accent color, overrides the theme accent. */
  accent: zColor().optional(),
  /** Small label above the hook, e.g. "Did you know?" */
  kicker: z.string().optional(),
  /** The scroll-stopper. Keep it under ~10 words. */
  hook: z.string().min(1),
  emoji: z.string(),
  /** 2–4 explanation beats. */
  beats: z.array(beatSchema).min(1).max(6),
  /** The payoff line shown under the big "OH WOW!" stamp. */
  reveal: z.string().min(1),
  /** Outro call to action. */
  cta: z.string().optional(),
  handle: z.string().default("@ohwow"),
  /** Where the fact comes from — shown small on the outro. */
  source: z.string().optional(),
  /** Path inside /public, e.g. "music/track.mp3". Leave empty for none. */
  music: z.string().optional(),
  musicVolume: z.number().min(0).max(1).default(0.25),
  /** Path inside /public to a voiceover file. */
  voiceover: z.string().optional(),
  /** Play the built-in pop/whoosh/ding sound effects. */
  sfx: z.boolean().default(true),
  /** Post caption + hashtags (not rendered, used when uploading). */
  caption: z.string().optional(),
});

export type Episode = z.infer<typeof episodeSchema>;
export type Beat = z.infer<typeof beatSchema>;
