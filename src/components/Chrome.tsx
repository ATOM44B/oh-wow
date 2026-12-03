// Persistent overlays: brand badge and progress bar.
import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_FAMILY } from "../fonts";
import { SAFE, type Theme } from "../theme";
import { Logo } from "./Logo";

export const ProgressBar: React.FC<{ theme: Theme }> = ({ theme }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const p = interpolate(frame, [0, durationInFrames - 1], [0, 1], { extrapolateRight: "clamp" });
  return (
    <div
      style={{
        position: "absolute",
        top: 70,
        left: SAFE.left,
        right: SAFE.left,
        height: 12,
        borderRadius: 6,
        background: "rgba(255,255,255,0.3)",
        overflow: "hidden",
      }}
    >
      <div style={{ width: `${p * 100}%`, height: "100%", background: theme.accent, borderRadius: 6 }} />
    </div>
  );
};

export const BrandBadge: React.FC<{ theme: Theme; number: number }> = ({ theme, number }) => {
  const frame = useCurrentFrame();
  const enter = interpolate(frame, [0, 10], [0, 1], { extrapolateRight: "clamp" });
  return (
    <div
      style={{
        position: "absolute",
        top: SAFE.top,
        left: SAFE.left,
        right: SAFE.right,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        opacity: enter,
        transform: `translateY(${(1 - enter) * -30}px)`,
      }}
    >
      <Logo theme={theme} size={58} />
      <div
        style={{
          fontFamily: FONT_FAMILY,
          fontWeight: 800,
          fontSize: 40,
          color: "white",
          background: "rgba(0,0,0,0.22)",
          padding: "6px 22px",
          borderRadius: 999,
        }}
      >
        #{String(number).padStart(3, "0")}
      </div>
    </div>
  );
};
