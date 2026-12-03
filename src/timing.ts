import type { Beat, Episode } from "./schema";

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;

const HOOK_MIN = 2.6;
const REVEAL_MIN = 3.4;
const OUTRO = 2.6;

/** Narration starts this many frames into its scene (after the pop-in). */
export const VO_DELAY = 5;
/** Breathing room after a narration line before the scene changes. */
const VO_TAIL = 0.35;

const stripMarks = (s: string) => s.replace(/\*/g, "");

/**
 * Roughly how long a viewer needs to read a line.
 * Thai has no spaces between words, so we also count characters.
 */
export const readingSeconds = (text: string) => {
  const clean = stripMarks(text).trim();
  const words = clean.split(/\s+/).filter(Boolean).length;
  const chars = [...clean].length;
  return 1.2 + Math.max(words * 0.27, chars * 0.055);
};

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

const beatSeconds = (b: Beat) => b.seconds ?? clamp(readingSeconds(b.text), 2.6, 5.5);

export type Segment = {
  kind: "hook" | "beat" | "reveal" | "outro";
  from: number;
  duration: number;
  index?: number;
  /** Narration clip for this scene, if any. */
  clip?: { src: string; seconds: number };
};

export const buildTimeline = (ep: Episode): { segments: Segment[]; total: number } => {
  const secs: { kind: Segment["kind"]; s: number; index?: number }[] = [
    { kind: "hook", s: clamp(readingSeconds(ep.hook), HOOK_MIN, 4.5) },
    ...ep.beats.map((b, i) => ({ kind: "beat" as const, s: beatSeconds(b), index: i })),
    { kind: "reveal", s: clamp(readingSeconds(ep.reveal) + 1, REVEAL_MIN, 6.5) },
    { kind: "outro", s: OUTRO },
  ];

  const clips = ep.narration?.clips ?? [];
  let from = 0;
  const segments = secs.map(({ kind, s, index }, i) => {
    const clip = clips[i];
    // With narration, the scene lasts as long as the voice needs (never shorter than reading time
    // for beats; hook and outro follow the voice so the pace stays snappy).
    const voice = clip ? clip.seconds + VO_DELAY / FPS + VO_TAIL : 0;
    const base = clip && (kind === "hook" || kind === "outro") ? Math.min(s, 2) : s;
    const duration = Math.round(Math.max(base, voice) * FPS);
    const seg: Segment = { kind, from, duration, index, clip };
    from += duration;
    return seg;
  });
  return { segments, total: from };
};
