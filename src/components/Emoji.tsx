import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_FAMILY } from "../fonts";

/** A generic studded toy brick (no brand marks), drawn in isometric view. */
const ToyBrick: React.FC<{ size: number; color?: string }> = ({ size, color = "#FFC400" }) => {
  // Isometric projection helpers for a 4×2 brick.
  const ix = (x: number, y: number, z: number) => 100 + (x - y) * 0.866 * 22;
  const iy = (x: number, y: number, z: number) => 70 + (x + y) * 0.5 * 22 - z * 22;
  const pt = (x: number, y: number, z: number) => `${ix(x, y, z)},${iy(x, y, z)}`;
  const H = 1.2;
  const studs: React.ReactNode[] = [];
  for (let y = 0; y < 2; y++)
    for (let x = 0; x < 4; x++) {
      const cx = ix(x + 0.5, y + 0.5, H);
      const cy = iy(x + 0.5, y + 0.5, H);
      studs.push(
        <g key={`${x}${y}`}>
          <rect x={cx - 11} y={cy - 9} width={22} height={9} fill="#E0A800" />
          <ellipse cx={cx} cy={cy} rx={11} ry={6.3} fill="#E0A800" />
          <ellipse cx={cx} cy={cy - 9} rx={11} ry={6.3} fill="#FFE066" />
        </g>,
      );
    }
  return (
    <svg width={size * 1.5} height={size * 1.12} viewBox="28 18 150 112">
      {/* left face */}
      <polygon points={`${pt(0, 2, 0)} ${pt(4, 2, 0)} ${pt(4, 2, H)} ${pt(0, 2, H)}`} fill="#E0A800" />
      {/* right face */}
      <polygon points={`${pt(4, 0, 0)} ${pt(4, 2, 0)} ${pt(4, 2, H)} ${pt(4, 0, H)}`} fill="#C99200" />
      {/* top */}
      <polygon points={`${pt(0, 0, H)} ${pt(4, 0, H)} ${pt(4, 2, H)} ${pt(0, 2, H)}`} fill={color} />
      {studs}
    </svg>
  );
};

/** Keywords that draw a custom icon instead of a system emoji. */
const ICONS: Record<string, (size: number) => React.ReactNode> = {
  ":brick:": (size) => <ToyBrick size={size} />,
};

/** Big bouncy emoji (or custom icon) that pops in and floats. */
export const Emoji: React.FC<{ emoji: string; size: number; delay?: number }> = ({ emoji, size, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - delay, fps, config: { damping: 8, stiffness: 140, mass: 0.8 } });
  const t = (frame - delay) / fps;
  const icon = ICONS[emoji];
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
      {icon ? icon(size) : emoji}
    </div>
  );
};

export const isIcon = (emoji: string) => emoji in ICONS;
export const renderIcon = (emoji: string, size: number) => ICONS[emoji]?.(size);
