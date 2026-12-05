// Doodle props, each drawn in a 520 × 520 box. `at` = frame the drawing starts.
// Add new ones here and reference them by name from an episode's "doodle" fields.
import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { HAND_FONT, INK, MARKER, Scribble, Stroke } from "./ink";

type P = { at: number };

export const Label: React.FC<{ x: number; y: number; at: number; size?: number; color?: string; children: string; anchor?: "start" | "middle" | "end" }> = ({
  x,
  y,
  at,
  size = 40,
  color = INK,
  children,
  anchor = "middle",
}) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [at, at + 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <text x={x} y={y} textAnchor={anchor} fontFamily={HAND_FONT} fontWeight={700} fontSize={size} fill={color} opacity={o}>
      {children}
    </text>
  );
};

/** Little pump icon (as on a dashboard). */
const pumpIcon = (x: number, y: number, s: number) =>
  `M${x} ${y + 60 * s} L${x} ${y} L${x + 34 * s} ${y} L${x + 34 * s} ${y + 60 * s} Z ` +
  `M${x + 6 * s} ${y + 8 * s} L${x + 28 * s} ${y + 8 * s} L${x + 28 * s} ${y + 22 * s} L${x + 6 * s} ${y + 22 * s} Z ` +
  `M${x + 34 * s} ${y + 12 * s} L${x + 46 * s} ${y + 20 * s} L${x + 46 * s} ${y + 46 * s} Q${x + 46 * s} ${y + 54 * s} ${x + 40 * s} ${y + 50 * s}`;

export const Car: React.FC<P & { door?: boolean; doorLabel?: string }> = ({ at, door, doorLabel = "fuel door" }) => (
  <>
    <Stroke d="M40 330 L40 280 Q44 250 90 244 L150 236 L205 175 Q215 166 235 166 L360 166 Q380 166 392 180 L440 238 Q482 246 486 280 L486 330 Z" at={at} dur={22} width={8} fill="#F4F4F5" />
    <Stroke d="M222 236 L250 188 L300 188 L300 236 Z" at={at + 14} dur={8} width={6} />
    <Stroke d="M318 236 L318 188 L362 188 L412 236 Z" at={at + 16} dur={8} width={6} />
    <Stroke d="M150 292 A48 48 0 1 1 149.9 292" at={at + 20} dur={10} width={8} fill="#FFFFFF" />
    <Stroke d="M392 292 A48 48 0 1 1 391.9 292" at={at + 22} dur={10} width={8} fill="#FFFFFF" />
    <Stroke d="M150 324 A16 16 0 1 1 149.9 324" at={at + 28} dur={6} width={6} />
    <Stroke d="M392 324 A16 16 0 1 1 391.9 324" at={at + 28} dur={6} width={6} />
    {door ? (
      <>
        <Stroke d="M418 252 L452 252 L452 282 L418 282 Z" at={at + 30} dur={8} width={6} fill={MARKER} />
        <Stroke d="M470 120 Q500 180 448 238" at={at + 38} dur={10} width={7} color={MARKER} />
        <Stroke d="M448 238 L446 214 M448 238 L470 228" at={at + 46} dur={5} width={7} color={MARKER} />
        <Label x={470} y={104} at={at + 40} color={MARKER}>{doorLabel}</Label>
      </>
    ) : null}
  </>
);

const Gauge: React.FC<P & { focus?: "pump" | "arrow" }> = ({ at, focus }) => (
  <>
    <Stroke d="M80 360 A190 190 0 0 1 440 360" at={at} dur={16} width={9} />
    <Stroke d="M100 300 L125 312 M170 222 L186 244 M260 190 L260 218 M350 222 L334 244 M420 300 L395 312" at={at + 10} dur={10} width={7} />
    <Label x={92} y={410} at={at + 14} size={46}>E</Label>
    <Label x={428} y={410} at={at + 14} size={46}>F</Label>
    <Stroke d="M260 380 L340 250" at={at + 18} dur={8} width={9} color={INK} />
    <Stroke d="M260 368 A12 12 0 1 1 259.9 368" at={at + 22} dur={5} width={8} fill={INK} />
    <Stroke d={pumpIcon(212, 410, 1)} at={at + 24} dur={12} width={6} />
    <Stroke d="M296 438 L296 474 L274 456 Z" at={at + 32} dur={6} width={6} fill={focus === "arrow" ? MARKER : INK} />
    {focus === "pump" ? <Stroke d="M235 400 A64 50 0 1 1 234 400" at={at + 36} dur={12} width={8} color={MARKER} /> : null}
    {focus === "arrow" ? (
      <>
        <Stroke d="M350 500 Q330 470 306 458" at={at + 38} dur={8} width={7} color={MARKER} />
        <Label x={420} y={512} at={at + 40} color={MARKER}>this side!</Label>
      </>
    ) : null}
  </>
);

const GaugeZoom: React.FC<P & { left?: string; right?: string }> = ({ at, left = "LEFT", right = "or RIGHT" }) => (
  <>
    <Stroke d={pumpIcon(150, 150, 3.2)} at={at} dur={22} width={9} />
    <Stroke d="M80 260 L30 300 L80 340 Z" at={at + 20} dur={10} width={8} fill={MARKER} />
    <Stroke d="M440 260 L490 300 L440 340 Z" at={at + 26} dur={10} width={6} color="#A1A1AA" />
    <Label x={60} y={410} at={at + 30} color={MARKER} size={42}>{left}</Label>
    <Label x={462} y={410} at={at + 34} color="#A1A1AA" size={42}>{right}</Label>
  </>
);

const Pump: React.FC<P> = ({ at }) => (
  <>
    <Stroke d="M150 470 L150 120 Q150 96 174 96 L306 96 Q330 96 330 120 L330 470 Z" at={at} dur={18} width={8} fill="#F4F4F5" />
    <Stroke d="M180 140 L300 140 L300 230 L180 230 Z" at={at + 12} dur={8} width={6} fill="#FFFFFF" />
    <Stroke d="M120 474 L360 474" at={at + 16} dur={6} width={8} />
    <Stroke d="M330 220 Q400 230 400 300 L400 380 Q400 410 380 400" at={at + 20} dur={12} width={8} />
    <Stroke d="M372 396 L360 430 L392 436 Z" at={at + 30} dur={6} width={6} fill={MARKER} />
    <Label x={240} y={198} at={at + 22} size={38} color={MARKER}>GAS</Label>
  </>
);

export const Question: React.FC<P & { x?: number; y?: number; size?: number }> = ({ at, x = 0, y = 0, size = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${size})`}>
    <Stroke d="M20 40 Q20 0 60 0 Q100 0 100 36 Q100 64 60 74 L60 104" at={at} dur={12} width={10} color={MARKER} />
    <Stroke d="M60 132 L60 136" at={at + 12} dur={3} width={14} color={MARKER} />
  </g>
);

/** Radiating lines for surprise. */
export const Burst: React.FC<P & { cx: number; cy: number; r?: number }> = ({ at, cx, cy, r = 150 }) => {
  const lines = Array.from({ length: 10 }).map((_, i) => {
    const a = (i / 10) * Math.PI * 2;
    return `M${cx + Math.cos(a) * r} ${cy + Math.sin(a) * r} L${cx + Math.cos(a) * (r + 50)} ${cy + Math.sin(a) * (r + 50)}`;
  });
  return <Stroke d={lines.join(" ")} at={at} dur={10} width={8} color={MARKER} />;
};

export const PROPS: Record<string, React.FC<P>> = {
  car: ({ at }) => (
    <>
      <Car at={at} />
      <Question at={at + 30} x={300} y={-10} size={0.9} />
    </>
  ),
  "car-door": ({ at }) => <Car at={at} door />,
  gauge: ({ at }) => <Gauge at={at} />,
  "gauge-pump": ({ at }) => <Gauge at={at} focus="pump" />,
  "gauge-arrow": ({ at }) => <GaugeZoom at={at} />,
  "gauge-arrow-th": ({ at }) => <GaugeZoom at={at} left="ซ้าย" right="หรือ ขวา" />,
  "car-door-th": ({ at }) => <Car at={at} door doorLabel="ฝาถังน้ำมัน" />,
  pump: ({ at }) => <Pump at={at} />,
  question: ({ at }) => <Question at={at} x={200} y={150} size={1.6} />,
  scribble: ({ at }) => <Scribble x={60} y={200} w={400} h={120} at={at} />,
};
