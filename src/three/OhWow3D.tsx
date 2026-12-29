// 3D version of an episode: a three.js scene under the usual Oh Wow! captions, logo and narration.
import React from "react";
import { AbsoluteFill, Html5Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { Logo } from "../components/Logo";
import type { Episode } from "../schema";
import { getTheme, SAFE } from "../theme";
import { buildTimeline, HEIGHT, VO_DELAY, WIDTH } from "../timing";
import { DoodleText } from "../doodle/DoodleText";
import { HAND_FONT, INK, MARKER, PAPER } from "../doodle/ink";
import { AirplaneWindowScene } from "./AirplaneWindow3D";
import { CameraSensorScene } from "./CameraSensor3D";
import { FilmCameraScene } from "./FilmCamera3D";
import { RunFlatScene } from "./RunFlat3D";
import { SantaScene } from "./Santa3D";
import { SnowmanScene } from "./Snowman3D";
import { FireworksScene } from "./Fireworks3D";
import { KeyboardScene } from "./Keyboard3D";
import { RotaryScene } from "./Rotary3D";
import { AtkinsonScene } from "./Atkinson3D";

const CAPTION_BOTTOM = 790;

const Caption: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div
    style={{
      position: "absolute",
      top: SAFE.top + 120,
      left: SAFE.left,
      right: SAFE.right - 40,
      height: CAPTION_BOTTOM - SAFE.top - 140,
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

const Pop: React.FC<{ children: React.ReactNode; rotate?: number; damping?: number }> = ({ children, rotate = 0, damping = 12 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping } });
  return <div style={{ transform: `scale(${s}) rotate(${rotate}deg)` }}>{children}</div>;
};

const chip: React.CSSProperties = {
  fontFamily: HAND_FONT,
  fontWeight: 700,
  borderRadius: 999,
};

const SceneFade: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const o = interpolate(frame, [0, 6, durationInFrames - 6, durationInFrames], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};

const fit = (text: string, size: number, chars: number) => {
  const n = [...text.replace(/\*/g, "")].length;
  return n <= chars ? size : Math.max(Math.round(size * 0.8), Math.round(size * Math.sqrt(chars / n)));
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

const SCENES: Record<string, React.FC<{ segments: ReturnType<typeof buildTimeline>["segments"] }>> = {
  "airplane-window": AirplaneWindowScene,
  "camera-sensor": CameraSensorScene,
  "film-camera": FilmCameraScene,
  "run-flat": RunFlatScene,
  santa: SantaScene,
  snowman: SnowmanScene,
  fireworks: FireworksScene,
  keyboard: KeyboardScene,
  rotary: RotaryScene,
  atkinson: AtkinsonScene,
};

export const OhWow3D: React.FC<Episode> = (ep) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const theme = getTheme("brand");
  const { segments } = buildTimeline(ep);
  const total = ep.beats.length + (ep.revealIsFact ? 1 : 0);
  const progress = interpolate(frame, [0, durationInFrames - 1], [0, 1], { extrapolateRight: "clamp" });
  const Scene = SCENES[ep.scene3d ?? ""];

  return (
    <AbsoluteFill style={{ background: "#ECEAE5" }}>
      <ThreeCanvas width={WIDTH} height={HEIGHT} flat camera={{ fov: 38, near: 0.1, far: 100, position: [0, 0, 9] }} style={{ position: "absolute", inset: 0 }}>
        {Scene ? <Scene segments={segments} /> : null}
      </ThreeCanvas>

      {/* soft white wash behind the captions so they stay readable over the 3D scene */}
      <AbsoluteFill
        style={{
          background: "linear-gradient(180deg, rgba(255,255,255,0.94) 0%, rgba(255,255,255,0.88) 34%, rgba(255,255,255,0) 46%)",
        }}
      />

      {segments.map((seg, i) => (
        <Sequence key={i} from={seg.from} durationInFrames={seg.duration} premountFor={fps}>
          <SceneFade>
            {seg.kind === "hook" && (
              <Caption>
                <Pop rotate={-3} damping={14}>
                  <div style={{ ...chip, fontSize: 40, color: PAPER, background: INK, padding: "6px 26px" }}>{ep.kicker ?? "Did you know?"}</div>
                </Pop>
                <DoodleText text={ep.hook} size={fit(ep.hook, 94, 40)} at={6} />
              </Caption>
            )}
            {seg.kind === "beat" && (
              <Caption>
                <Pop rotate={4} damping={10}>
                  <div style={{ ...chip, fontSize: 44, color: INK, border: `5px solid ${INK}`, background: MARKER, padding: "2px 24px" }}>
                    {seg.index! + 1} / {total}
                  </div>
                </Pop>
                <DoodleText text={ep.beats[seg.index!].text} size={fit(ep.beats[seg.index!].text, 78, 56)} at={6} />
              </Caption>
            )}
            {seg.kind === "reveal" && (
              <Caption>
                {ep.revealIsFact ? (
                  <Pop rotate={4} damping={10}>
                    <div style={{ ...chip, fontSize: 44, color: INK, border: `5px solid ${INK}`, background: MARKER, padding: "2px 24px" }}>
                      {total} / {total}
                    </div>
                  </Pop>
                ) : null}
                <RevealStamp />
                <DoodleText text={ep.reveal} size={fit(ep.reveal, 70, 50)} at={14} />
              </Caption>
            )}
            {seg.kind === "outro" && (
              <Caption>
                <Logo theme={theme} size={120} ohColor={INK} />
                <DoodleText text={ep.cta ?? "Follow for a new *Oh Wow!* every day"} size={62} at={6} />
                <div style={{ fontFamily: HAND_FONT, fontWeight: 700, fontSize: 40, color: INK }}>{ep.handle}</div>
                {ep.source ? (
                  <div style={{ fontFamily: HAND_FONT, fontWeight: 600, fontSize: 26, color: "#52525B", textAlign: "center" }}>Source: {ep.source}</div>
                ) : null}
              </Caption>
            )}
          </SceneFade>

          {ep.sfx && seg.kind === "reveal" && <Html5Audio src={staticFile("sfx/ding.wav")} volume={0.45} />}
          {seg.clip && (
            <Sequence from={VO_DELAY} layout="none">
              <Html5Audio src={staticFile(seg.clip.src)} />
            </Sequence>
          )}
        </Sequence>
      ))}

      {/* brand chip + progress */}
      <div style={{ position: "absolute", top: SAFE.top, left: SAFE.left }}>
        <Logo theme={theme} size={52} ohColor={INK} />
      </div>
      <div style={{ position: "absolute", top: 70, left: SAFE.left, right: SAFE.left, height: 12, borderRadius: 6, background: "#E4E4E7" }}>
        <div style={{ width: `${progress * 100}%`, height: "100%", borderRadius: 6, background: MARKER }} />
      </div>
    </AbsoluteFill>
  );
};
