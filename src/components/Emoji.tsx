import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_FAMILY } from "../fonts";

/** Big bouncy emoji that pops in and floats. */
export const Emoji: React.FC<{ emoji: string; size: number; delay?: number }> = ({ emoji, size, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - delay, fps, config: { damping: 8, stiffness: 140, mass: 0.8 } });
  const t = (frame - delay) / fps;
  return (
    <div
      style={{
        fontFamily: FONT_FAMILY,
        fontSize: size,
        lineHeight: 1,
        transform: `translateY(${Math.sin(t * 3) * 12}px) rotate(${Math.sin(t * 2.2) * 6}deg) scale(${s})`,
        filter: "drop-shadow(0 18px 24px rgba(0,0,0,0.28))",
      }}
    >
      {emoji}
    </div>
  );
};
