// The Oh Wow! presenter: a stick figure that is drawn once, then changes pose
// smoothly from scene to scene.
import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { INK, MARKER, Stroke } from "./ink";

export type Pose = "think" | "point" | "shock" | "happy" | "wave";

type Pt = [number, number];
type Joints = { lElbow: Pt; lHand: Pt; rElbow: Pt; rHand: Pt; lean: number };

// Coordinates in a 300 × 520 box. "l"/"r" are the figure's screen-left / screen-right arm.
const POSES: Record<Pose, Joints> = {
  think: { lElbow: [118, 250], lHand: [178, 262], rElbow: [205, 235], rHand: [172, 150], lean: 0 },
  point: { lElbow: [85, 205], lHand: [12, 160], rElbow: [195, 255], rHand: [215, 320], lean: -4 },
  shock: { lElbow: [80, 150], lHand: [100, 62], rElbow: [220, 150], rHand: [200, 62], lean: 0 },
  happy: { lElbow: [78, 135], lHand: [40, 55], rElbow: [222, 135], rHand: [260, 55], lean: 0 },
  wave: { lElbow: [110, 260], lHand: [95, 330], rElbow: [228, 150], rHand: [250, 60], lean: 3 },
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpPt = (a: Pt, b: Pt, t: number): Pt => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

/**
 * `timeline`: list of [startFrame, pose]. The figure eases between poses over 7 frames.
 * `drawAt`: frame at which the figure is first drawn.
 */
export const StickFigure: React.FC<{ timeline: [number, Pose][]; drawAt?: number; scale?: number }> = ({
  timeline,
  drawAt = 4,
  scale = 1,
}) => {
  const frame = useCurrentFrame();
  let idx = 0;
  for (let i = 0; i < timeline.length; i++) if (frame >= timeline[i][0]) idx = i;
  const cur = timeline[idx];
  const prev = timeline[Math.max(0, idx - 1)];
  const t = interpolate(frame, [cur[0], cur[0] + 7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ease = 1 - Math.pow(1 - t, 3);
  const a = POSES[prev[1]];
  const b = POSES[cur[1]];
  const j: Joints = {
    lElbow: lerpPt(a.lElbow, b.lElbow, ease),
    lHand: lerpPt(a.lHand, b.lHand, ease),
    rElbow: lerpPt(a.rElbow, b.rElbow, ease),
    rHand: lerpPt(a.rHand, b.rHand, ease),
    lean: lerp(a.lean, b.lean, ease),
  };
  const pose = cur[1];
  // Waving hand swings; everything bobs gently.
  if (pose === "wave") {
    const s = Math.sin((frame - cur[0]) / 3.2) * 22;
    j.rHand = [j.rHand[0] + s, j.rHand[1] + Math.abs(s) * 0.3];
  }
  const bob = Math.sin(frame / 9) * 4;
  const jump = pose === "shock" || pose === "happy" ? -Math.abs(Math.sin(((frame - cur[0]) / 30) * Math.PI * 2)) * 14 * Math.max(0, 1 - (frame - cur[0]) / 40) : 0;

  const sh: Pt = [150, 190];
  const arm = (e: Pt, h: Pt) => `M${sh[0]} ${sh[1]} L${e[0].toFixed(1)} ${e[1].toFixed(1)} L${h[0].toFixed(1)} ${h[1].toFixed(1)}`;
  const drawn = frame >= drawAt + 30; // after the draw-in, render arms as plain paths so they can move

  const face = () => {
    switch (pose) {
      case "shock":
        return (
          <>
            <circle cx={130} cy={82} r={9} fill={INK} />
            <circle cx={170} cy={82} r={9} fill={INK} />
            <ellipse cx={150} cy={118} rx={12} ry={16} fill="none" stroke={INK} strokeWidth={6} />
            <path d="M118 62 L138 70 M182 62 L162 70" stroke={INK} strokeWidth={5} strokeLinecap="round" />
          </>
        );
      case "think":
        return (
          <>
            <circle cx={136} cy={76} r={7} fill={INK} />
            <circle cx={174} cy={76} r={7} fill={INK} />
            <path d="M134 116 Q150 110 166 114" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
            <path d="M160 56 Q172 50 184 56" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
          </>
        );
      default:
        return (
          <>
            <circle cx={130} cy={82} r={7} fill={INK} />
            <circle cx={170} cy={82} r={7} fill={INK} />
            <path d="M126 106 Q150 132 174 106" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
          </>
        );
    }
  };

  return (
    <g transform={`translate(0 ${bob + jump}) scale(${scale})`}>
      <g transform={`rotate(${j.lean} 150 470)`}>
        {/* head, body, legs: drawn once */}
        <Stroke d="M150 35 A55 55 0 1 1 149.9 35 Z" at={drawAt} dur={12} width={8} />
        <Stroke d="M150 145 L150 322" at={drawAt + 10} dur={8} width={8} />
        <Stroke d="M150 320 L104 470 L80 472" at={drawAt + 16} dur={8} width={8} />
        <Stroke d="M150 320 L196 470 L222 472" at={drawAt + 18} dur={8} width={8} />
        {drawn ? (
          <>
            <path d={arm(j.lElbow, j.lHand)} fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
            <path d={arm(j.rElbow, j.rHand)} fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
          </>
        ) : (
          <>
            <Stroke d={arm(j.lElbow, j.lHand)} at={drawAt + 20} dur={8} width={8} />
            <Stroke d={arm(j.rElbow, j.rHand)} at={drawAt + 22} dur={8} width={8} />
          </>
        )}
        {frame >= drawAt + 12 ? face() : null}
        {/* orange cheeks when excited */}
        {(pose === "happy" || pose === "wave") && frame >= drawAt + 12 ? (
          <>
            <ellipse cx={112} cy={104} rx={10} ry={6} fill={MARKER} opacity={0.8} />
            <ellipse cx={188} cy={104} rx={10} ry={6} fill={MARKER} opacity={0.8} />
          </>
        ) : null}
      </g>
    </g>
  );
};
