import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import type { Theme } from "../theme";

/** Animated gradient with drifting blurred blobs and a dot pattern. */
export const Background: React.FC<{ theme: Theme; flashAt?: number }> = ({ theme, flashAt }) => {
  const frame = useCurrentFrame();
  const t = frame / 30;

  const blob = (i: number) => {
    const size = 760 - i * 90;
    const x = 540 + Math.sin(t * 0.55 + i * 2.1) * 360 - size / 2;
    const y = 960 + Math.cos(t * 0.42 + i * 1.7) * 640 - size / 2;
    return (
      <div
        key={i}
        style={{
          position: "absolute",
          width: size,
          height: size,
          left: x,
          top: y,
          borderRadius: "50%",
          background: theme.blobs[i],
          filter: "blur(130px)",
          opacity: 0.75,
        }}
      />
    );
  };

  const flash =
    flashAt === undefined
      ? 0
      : interpolate(frame, [flashAt, flashAt + 2, flashAt + 14], [0, 0.85, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

  return (
    <AbsoluteFill
      style={{ background: `linear-gradient(170deg, ${theme.bg[0]} 0%, ${theme.bg[1]} 100%)`, overflow: "hidden" }}
    >
      <AbsoluteFill style={{ transform: `scale(${1.05 + Math.sin(t * 0.3) * 0.03})` }}>
        {[0, 1, 2].map(blob)}
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          backgroundImage: "radial-gradient(rgba(255,255,255,0.22) 3px, transparent 3.5px)",
          backgroundSize: "46px 46px",
          backgroundPosition: `0px ${(frame * 0.6) % 46}px`,
          opacity: 0.5,
        }}
      />
      {/* Soft vignette keeps white text readable on bright blobs. */}
      <AbsoluteFill
        style={{ background: "radial-gradient(ellipse at center, transparent 45%, rgba(0,0,0,0.28) 100%)" }}
      />
      <AbsoluteFill style={{ background: "white", opacity: flash }} />
    </AbsoluteFill>
  );
};
