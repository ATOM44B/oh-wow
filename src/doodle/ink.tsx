// Hand-drawn primitives: wobbly "boiling" ink and strokes that draw themselves.
import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { continueRender, delayRender } from "remotion";
import { loadFont } from "@remotion/fonts";
import latin600 from "@fontsource/mali/files/mali-latin-600-normal.woff2";
import latin700 from "@fontsource/mali/files/mali-latin-700-normal.woff2";
import thai600 from "@fontsource/mali/files/mali-thai-600-normal.woff2";
import thai700 from "@fontsource/mali/files/mali-thai-700-normal.woff2";

export const INK = "#0B0B0C";
export const PAPER = "#FFFFFF";
export const MARKER = "#FF6B00";

/** Mali: a rounded handwriting face with Latin + Thai. */
export const HAND_FONT = '"Mali", "Kanit", "Noto Color Emoji", sans-serif';

const THAI = "U+0E01-0E5B, U+200C-200D, U+25CC";
const h = delayRender("Loading Mali font");
Promise.all([
  loadFont({ family: "Mali", url: latin600, weight: "600", unicodeRange: "U+0000-024F, U+2000-206F" }),
  loadFont({ family: "Mali", url: latin700, weight: "700", unicodeRange: "U+0000-024F, U+2000-206F" }),
  loadFont({ family: "Mali", url: thai600, weight: "600", unicodeRange: THAI }),
  loadFont({ family: "Mali", url: thai700, weight: "700", unicodeRange: THAI }),
])
  .then(() => continueRender(h))
  .catch(() => continueRender(h));

/**
 * SVG filter that displaces lines slightly and changes 8 times a second,
 * the classic "line boil" of hand-drawn animation.
 */
export const BoilFilter: React.FC<{ id: string; strength?: number }> = ({ id, strength = 3.2 }) => {
  const frame = useCurrentFrame();
  const seed = Math.floor(frame / 4) % 7;
  return (
    <defs>
      <filter id={id} x="-10%" y="-10%" width="120%" height="120%">
        <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed={seed} result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale={strength} xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </defs>
  );
};

type StrokeProps = {
  d: string;
  /** Frame (relative to the scene) at which drawing starts. */
  at?: number;
  /** Frames the stroke takes to draw. */
  dur?: number;
  color?: string;
  width?: number;
  fill?: string;
  /** Fill fades in after the outline finishes. */
  fillOpacity?: number;
};

/** A path that draws itself like a pen stroke. */
export const Stroke: React.FC<StrokeProps> = ({ d, at = 0, dur = 14, color = INK, width = 7, fill, fillOpacity = 1 }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [at, at + dur], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.quad),
  });
  const f = fill ? interpolate(frame, [at + dur * 0.8, at + dur + 6], [0, fillOpacity], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
  if (p <= 0) return null;
  return (
    <>
      {fill ? <path d={d} fill={fill} fillOpacity={f} stroke="none" /> : null}
      <path
        d={d}
        pathLength={1}
        fill="none"
        stroke={color}
        strokeWidth={width}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray="1 1"
        strokeDashoffset={1 - p}
      />
    </>
  );
};

/** A canvas for doodles: viewBox in its own units, boiling ink applied to everything inside. */
export const Sketch: React.FC<{
  w: number;
  h: number;
  vb?: string;
  id: string;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ w, h, vb, id, children, style }) => (
  <svg width={w} height={h} viewBox={vb ?? `0 0 ${w} ${h}`} style={{ overflow: "visible", ...style }}>
    <BoilFilter id={id} />
    <g filter={`url(#${id})`}>{children}</g>
  </svg>
);

/** Orange marker scribble behind/under things (a quick zig-zag fill). */
export const Scribble: React.FC<{ x: number; y: number; w: number; h: number; at?: number; dur?: number }> = ({
  x,
  y,
  w,
  h,
  at = 0,
  dur = 12,
}) => {
  const rows = Math.max(3, Math.round(h / 14));
  let d = `M${x} ${y}`;
  for (let i = 0; i <= rows; i++) {
    const yy = y + (h * i) / rows;
    d += ` L${i % 2 ? x : x + w} ${yy + (i % 2 ? 4 : -4)}`;
  }
  return <Stroke d={d} at={at} dur={dur} color={MARKER} width={16} />;
};
