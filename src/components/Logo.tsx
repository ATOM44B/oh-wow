import React from "react";
import { FONT_FAMILY } from "../fonts";
import type { Theme } from "../theme";

/** The "Oh Wow!" wordmark. `size` is the font size in px. */
export const Logo: React.FC<{ theme: Theme; size: number; ohColor?: string }> = ({ theme, size, ohColor = "white" }) => (
  <div
    style={{
      fontFamily: FONT_FAMILY,
      fontWeight: 900,
      fontSize: size,
      lineHeight: 1,
      letterSpacing: -size * 0.02,
      display: "flex",
      alignItems: "baseline",
      gap: size * 0.18,
      textShadow: `0 ${size * 0.06}px 0 rgba(0,0,0,0.25)`,
      whiteSpace: "nowrap",
    }}
  >
    <span style={{ color: ohColor }}>Oh</span>
    <span
      style={{
        color: theme.onAccent,
        background: theme.accent,
        padding: `${size * 0.04}px ${size * 0.2}px ${size * 0.08}px`,
        borderRadius: size * 0.22,
        transform: "rotate(-4deg)",
        display: "inline-block",
        textShadow: "none",
        boxShadow: `0 ${size * 0.08}px 0 rgba(0,0,0,0.22)`,
      }}
    >
      Wow!
    </span>
  </div>
);
