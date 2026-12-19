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

export const clipSchema = z.object({
  /** Path inside /public. */
  src: z.string(),
  seconds: z.number().positive(),
});

/**
 * Optional voiceover. Write the spoken `lines`, then run
 * `npm run voice -- <id>` to generate the audio and fill in `clips`.
 */
export const narrationSchema = z.object({
  /** Kokoro voice id, or a blend like "am_michael:0.6+am_puck:0.4". */
  voice: z.string().default("am_michael:0.6+am_puck:0.4"),
  speed: z.number().min(0.5).max(2).default(1.1),
  lines: z.object({
    hook: z.string(),
    beats: z.array(z.string()),
    reveal: z.string(),
    outro: z.string().optional(),
  }),
  /** Generated: one clip per segment, in order hook, beats…, reveal, outro. */
  clips: z.array(clipSchema).optional(),
});

export const doodleSchema = z.object({
  /** Prop drawn during the hook (see src/doodle/props.tsx). */
  hook: z.string().optional(),
  /** One prop per beat, in order. */
  beats: z.array(z.string()).optional(),
  reveal: z.string().optional(),
});

export const episodeSchema = z.object({
  /** URL-safe id, also the composition id and output filename. */
  id: z.string().regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers and dashes"),
  number: z.number().int().min(1),
  language: z.enum(["en", "th"]).default("en"),
  theme: z.enum(THEME_NAMES).default("brand"),
  /** "classic": bold cards and kinetic text. "doodle": hand-drawn stick-figure explainer on white. */
  style: z.enum(["classic", "doodle"]).default("classic"),
  /** Optional 3D scene key: also registers an "<id>-3d" composition (see src/three/OhWow3D.tsx). */
  scene3d: z.string().optional(),
  /** Which doodle props to draw in each scene (doodle style only). */
  doodles: doodleSchema.optional(),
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
  /** Count the reveal as the last numbered fact (e.g. "5 / 5" in a "5 facts" video). */
  revealIsFact: z.boolean().default(false),
  /** Outro call to action. */
  cta: z.string().optional(),
  handle: z.string().default("@ohwow"),
  /** Where the fact comes from — shown small on the outro. */
  source: z.string().optional(),
  /** Path inside /public, e.g. "music/track.mp3". Leave empty for none. */
  music: z.string().optional(),
  musicVolume: z.number().min(0).max(1).default(0.25),
  /** Path inside /public to a single pre-made voiceover file. */
  voiceover: z.string().optional(),
  /** Per-scene narration generated with `npm run voice`. Scenes stretch to fit it. */
  narration: narrationSchema.optional(),
  /** Play the built-in pop/whoosh/ding sound effects. */
  sfx: z.boolean().default(true),
  /** Post caption + hashtags (not rendered, used when uploading). */
  caption: z.string().optional(),
});

export type Episode = z.infer<typeof episodeSchema>;
export type Beat = z.infer<typeof beatSchema>;
