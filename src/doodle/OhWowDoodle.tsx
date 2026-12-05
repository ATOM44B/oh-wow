// Doodle-style episode: hand-drawn stick-figure explainer on white paper,
// black ink with Wow Orange marker. Same timeline, narration and props as the classic style.
import React from "react";
import {
  AbsoluteFill,
  Html5Audio,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Logo } from "../components/Logo";
import type { Episode } from "../schema";
import { getTheme, SAFE } from "../theme";
import { buildTimeline, VO_DELAY, type Segment } from "../timing";
import { DoodleText } from "./DoodleText";
import { BoilFilter, HAND_FONT, INK, MARKER, PAPER } from "./ink";
import { Burst, PROPS } from "./props";
import { PROPS2 } from "./props2";

export const ALL_PROPS = { ...PROPS, ...PROPS2 };
import { StickFigure, type Pose } from "./StickFigure";

const STAGE_TOP = 790;
const STAGE_H = 680;

/** Fades a scene's own drawings out in its last frames, like a quick erase. */
const SceneFade: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const o = interpolate(frame, [durationInFrames - 6, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};

const Caption: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div
    style={{
      position: "absolute",
      top: SAFE.top + 120,
      left: SAFE.left,
      right: SAFE.right - 40,
      height: STAGE_TOP - SAFE.top - 140,
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
      alignItems: "center",
      gap: 30,
    }}
  >
    {children}
  </div>
);

const Kicker: React.FC<{ text: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 14 } });
  return (
    <div
      style={{
        fontFamily: HAND_FONT,
        fontWeight: 700,
        fontSize: 40,
        color: PAPER,
        background: INK,
        padding: "6px 26px",
        borderRadius: 999,
        transform: `scale(${s}) rotate(-3deg)`,
      }}
    >
      {text}
    </div>
  );
};

/** The prop drawing on the left of the stage. */
const Stage: React.FC<{ prop?: string; children?: React.ReactNode }> = ({ prop, children }) => {
  const Prop = prop ? ALL_PROPS[prop as keyof typeof ALL_PROPS] : undefined;
  return (
    <svg
      width={620}
      height={STAGE_H}
      viewBox="0 0 520 570"
      style={{ position: "absolute", left: SAFE.left - 20, top: STAGE_TOP, overflow: "visible" }}
    >
      <BoilFilter id={`boil-prop-${prop ?? "none"}`} />
      <g filter={`url(#boil-prop-${prop ?? "none"})`}>
        {Prop ? <Prop at={4} /> : null}
        {children}
      </g>
    </svg>
  );
};

const NumberBadge: React.FC<{ n: number; total: number }> = ({ n, total }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 10 } });
  return (
    <div
      style={{
        fontFamily: HAND_FONT,
        fontWeight: 700,
        fontSize: 44,
        color: INK,
        border: `5px solid ${INK}`,
        background: MARKER,
        borderRadius: 999,
        padding: "2px 24px",
        transform: `scale(${s}) rotate(4deg)`,
      }}
    >
      {n} / {total}
    </div>
  );
};

/** Shrink long captions so they always fit the caption area. */
const fit = (text: string, size: number, chars: number) => {
  const n = [...text.replace(/\*/g, "")].length;
  return n <= chars ? size : Math.max(Math.round(size * 0.8), Math.round(size * Math.sqrt(chars / n)));
};

const posesFor = (segments: Segment[]): [number, Pose][] =>
  segments.flatMap((s): [number, Pose][] => {
    if (s.kind === "hook") return [[s.from, "think"]];
    if (s.kind === "beat") return [[s.from, "point"]];
    if (s.kind === "reveal") return [[s.from, "shock"], [s.from + Math.round(s.duration * 0.6), "happy"]];
    return [[s.from, "wave"]];
  });

export const OhWowDoodle: React.FC<Episode> = (ep) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const theme = getTheme("brand");
  const { segments } = buildTimeline(ep);
  const total = ep.beats.length + (ep.revealIsFact ? 1 : 0);
  const th = ep.language === "th";
  const progress = interpolate(frame, [0, durationInFrames - 1], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ background: PAPER }}>
      {/* notebook dot grid */}
      <AbsoluteFill
        style={{
          backgroundImage: "radial-gradient(#E4E4E7 3px, transparent 3.5px)",
          backgroundSize: "54px 54px",
          backgroundPosition: "27px 27px",
        }}
      />

      {segments.map((seg, i) => (
        <Sequence key={i} from={seg.from} durationInFrames={seg.duration} premountFor={fps}>
          <SceneFade>
            {seg.kind === "hook" && (
              <>
                <Caption>
                  <Kicker text={ep.kicker ?? (th ? "รู้หรือไม่?" : "Did you know?")} />
                  <DoodleText text={ep.hook} size={fit(ep.hook, 94, 40)} at={6} />
                </Caption>
                <Stage prop={ep.doodles?.hook} />
              </>
            )}
            {seg.kind === "beat" && (
              <>
                <Caption>
                  <NumberBadge n={seg.index! + 1} total={total} />
                  <DoodleText text={ep.beats[seg.index!].text} size={fit(ep.beats[seg.index!].text, 78, 56)} at={6} />
                </Caption>
                <Stage prop={ep.doodles?.beats?.[seg.index!]} />
              </>
            )}
            {seg.kind === "reveal" && (
              <>
                <Caption>
                  {ep.revealIsFact ? <NumberBadge n={total} total={total} /> : null}
                  <RevealStamp />
                  <DoodleText text={ep.reveal} size={fit(ep.reveal, 70, 50)} at={14} />
                </Caption>
                <Stage prop={ep.doodles?.reveal} />
                <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
                  <BoilFilter id="boil-burst" />
                  <g filter="url(#boil-burst)">
                    <Burst at={2} cx={790} cy={STAGE_TOP + 215} r={120} />
                  </g>
                </svg>
              </>
            )}
            {seg.kind === "outro" && (
              <Caption>
                <Logo theme={theme} size={120} ohColor={INK} />
                <DoodleText text={ep.cta ?? (th ? "กดติดตาม รับเรื่อง *Oh Wow!* ทุกวัน" : "Follow for a new *Oh Wow!* every day")} size={62} at={6} />
                <div style={{ fontFamily: HAND_FONT, fontWeight: 700, fontSize: 40, color: INK }}>{ep.handle}</div>
                {ep.source ? (
                  <div style={{ fontFamily: HAND_FONT, fontWeight: 600, fontSize: 26, color: "#52525B", textAlign: "center" }}>
                    {th ? "ที่มา: " : "Source: "}
                    {ep.source}
                  </div>
                ) : null}
              </Caption>
            )}
          </SceneFade>

          {/* Pencil scratch only when the video opens and on the follow-us ending; a soft ding on the reveal. */}
          {ep.sfx && (seg.kind === "hook" || seg.kind === "outro") && (
            <Html5Audio src={staticFile("sfx/scribble.wav")} volume={0.35} />
          )}
          {ep.sfx && seg.kind === "reveal" && <Html5Audio src={staticFile("sfx/ding.wav")} volume={0.45} />}
          {seg.clip && (
            <Sequence from={VO_DELAY} layout="none">
              <Html5Audio src={staticFile(seg.clip.src)} />
            </Sequence>
          )}
        </Sequence>
      ))}

      {/* the presenter stays on stage the whole video */}
      <svg
        width={300}
        height={520}
        viewBox="0 0 300 520"
        style={{ position: "absolute", left: 1080 - SAFE.right - 300 + 20, top: STAGE_TOP + 130, overflow: "visible" }}
      >
        <BoilFilter id="boil-figure" strength={2.6} />
        <g filter="url(#boil-figure)">
          <StickFigure timeline={posesFor(segments)} />
        </g>
      </svg>

      {/* brand chip + progress */}
      <div style={{ position: "absolute", top: SAFE.top, left: SAFE.left }}>
        <Logo theme={theme} size={52} ohColor={INK} />
      </div>
      <div style={{ position: "absolute", top: 70, left: SAFE.left, right: SAFE.left, height: 12, borderRadius: 6, background: "#E4E4E7" }}>
        <div style={{ width: `${progress * 100}%`, height: "100%", borderRadius: 6, background: MARKER }} />
      </div>

      {ep.music ? <Html5Audio src={staticFile(ep.music)} loop volume={ep.musicVolume * 0.55} /> : null}
    </AbsoluteFill>
  );
};

const RevealStamp: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 8, stiffness: 180 } });
  return (
    <div
      style={{
        fontFamily: HAND_FONT,
        fontWeight: 700,
        fontSize: 150,
        lineHeight: 1,
        color: MARKER,
        WebkitTextStroke: `6px ${INK}`,
        paintOrder: "stroke fill",
        transform: `scale(${interpolate(s, [0, 1], [2.4, 1])}) rotate(-6deg)`,
        opacity: Math.min(1, s * 3),
        whiteSpace: "nowrap",
      }}
    >
      OH WOW!
    </div>
  );
};
