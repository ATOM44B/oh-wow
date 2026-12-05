import React from "react";
import { AbsoluteFill, Html5Audio, interpolate, Sequence, staticFile, useVideoConfig } from "remotion";
import { Background } from "./components/Background";
import { BrandBadge, ProgressBar } from "./components/Chrome";
import type { Episode } from "./schema";
import { BeatScene, HookScene, OutroScene, RevealScene } from "./scenes/Scenes";
import { getTheme } from "./theme";
import { buildTimeline, VO_DELAY } from "./timing";
import { OhWowDoodle } from "./doodle/OhWowDoodle";

/** One Oh Wow! episode: hook → beats → OH WOW! reveal → outro. */
export const OhWow: React.FC<Episode> = (ep) => {
  if (ep.style === "doodle") return <OhWowDoodle {...ep} />;
  return <OhWowClassic {...ep} />;
};

const OhWowClassic: React.FC<Episode> = (ep) => {
  const { durationInFrames, fps } = useVideoConfig();
  const theme = getTheme(ep.theme, ep.accent);
  const { segments } = buildTimeline(ep);
  const reveal = segments.find((s) => s.kind === "reveal")!;

  return (
    <AbsoluteFill>
      <Background theme={theme} flashAt={reveal.from} />

      {segments.map((seg, i) => (
        <Sequence key={i} from={seg.from} durationInFrames={seg.duration} premountFor={fps}>
          {seg.kind === "hook" && <HookScene ep={ep} theme={theme} />}
          {seg.kind === "beat" && (
            <BeatScene beat={ep.beats[seg.index!]} index={seg.index!} total={ep.beats.length + (ep.revealIsFact ? 1 : 0)} theme={theme} />
          )}
          {seg.kind === "reveal" && <RevealScene ep={ep} theme={theme} />}
          {seg.kind === "outro" && <OutroScene ep={ep} theme={theme} />}

          {ep.sfx && (
            <Html5Audio
              src={staticFile(
                seg.kind === "reveal" ? "sfx/ding.wav" : seg.kind === "hook" ? "sfx/pop.wav" : "sfx/whoosh.wav",
              )}
              // Sound effects sit a little lower under narration.
              volume={(seg.kind === "reveal" ? 0.7 : 0.45) * (seg.clip ? 0.6 : 1)}
            />
          )}
          {seg.clip && (
            <Sequence from={VO_DELAY} layout="none">
              <Html5Audio src={staticFile(seg.clip.src)} />
            </Sequence>
          )}
        </Sequence>
      ))}

      <BrandBadge theme={theme} number={ep.number} />
      <ProgressBar theme={theme} />

      {ep.music ? (
        <Html5Audio
          src={staticFile(ep.music)}
          loop
          volume={(f) =>
            ep.musicVolume *
            (ep.narration?.clips ? 0.55 : 1) *
            interpolate(f, [0, 15, durationInFrames - 30, durationInFrames], [0, 1, 1, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })
          }
        />
      ) : null}
      {ep.voiceover ? <Html5Audio src={staticFile(ep.voiceover)} /> : null}
    </AbsoluteFill>
  );
};
