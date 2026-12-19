// Shared helpers for Oh Wow! 3D scenes. All animation is driven by the Remotion frame.
import React, { useMemo } from "react";
import { Easing, interpolate } from "remotion";
import * as THREE from "three";

export const ORANGE = "#FF6B00";
export const INK = "#0B0B0C";

export const ease = Easing.inOut(Easing.cubic);

/** Keyframes [[frame, value], ...] with eased, clamped interpolation. */
export const kf = (frame: number, keys: [number, number][]) =>
  interpolate(
    frame,
    keys.map((k) => k[0]),
    keys.map((k) => k[1]),
    { easing: ease, extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

export const kf3 = (frame: number, keys: [number, [number, number, number]][]) =>
  [0, 1, 2].map((i) => kf(frame, keys.map(([f, v]) => [f, v[i]]))) as [number, number, number];

/** 0 → 1 over `len` frames after `from`, back to 0 over `len` frames before `to`. */
export const window01 = (frame: number, from: number, to: number, len = 14) =>
  kf(frame, [
    [from, 0],
    [from + len, 1],
    [to - len, 1],
    [to, 0],
  ]);

/** Deterministic pseudo-random number in [0, 1). */
export const rand = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** Rounded rectangle centred on 0,0 (as a Shape, or as a Path for holes). */
export const rr = <T extends THREE.Path>(w: number, h: number, r: number, path: T): T => {
  const x = -w / 2;
  const y = -h / 2;
  path.moveTo(x + r, y);
  path.lineTo(x + w - r, y);
  path.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  path.lineTo(x + w, y + h - r);
  path.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  path.lineTo(x + r, y + h);
  path.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  path.lineTo(x, y + r);
  path.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return path;
};

/** Point the camera and shift the picture down so the 3D action sits below the captions. */
export const aimCamera = (camera: THREE.PerspectiveCamera, pos: [number, number, number], look: [number, number, number], shiftDown = 170) => {
  camera.position.set(...pos);
  camera.lookAt(...look);
  camera.setViewOffset(1080, 1920, 0, -shiftDown, 1080, 1920);
  camera.updateProjectionMatrix();
};

type TextOpts = { bg?: string; fg?: string; pill?: boolean };
const textTexture = (text: string, { bg = "#FFFFFF", fg = INK, pill = true }: TextOpts) => {
  const c = document.createElement("canvas");
  const font = "700 88px Mali, sans-serif";
  const g0 = c.getContext("2d")!;
  g0.font = font;
  const w = Math.ceil(g0.measureText(text).width) + (pill ? 110 : 30);
  c.width = Math.max(160, w);
  c.height = 170;
  const g = c.getContext("2d")!;
  if (pill) {
    g.fillStyle = bg;
    g.beginPath();
    g.roundRect(8, 8, c.width - 16, c.height - 16, 76);
    g.fill();
    g.lineWidth = 10;
    g.strokeStyle = INK;
    g.stroke();
  }
  g.font = font;
  g.fillStyle = fg;
  g.textAlign = "center";
  g.textBaseline = "middle";
  if (!pill) {
    g.lineWidth = 14;
    g.strokeStyle = "#FFFFFF";
    g.strokeText(text, c.width / 2, 92);
  }
  g.fillText(text, c.width / 2, 92);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return { t, aspect: c.width / c.height };
};

/** A text label that always faces the camera. `height` is in world units. */
export const TextSprite: React.FC<{
  text: string;
  position: [number, number, number];
  height?: number;
  opacity?: number;
  bg?: string;
  fg?: string;
  pill?: boolean;
}> = ({ text, position, height = 0.4, opacity = 1, bg, fg, pill }) => {
  const { t, aspect } = useMemo(() => textTexture(text, { bg, fg, pill }), [text, bg, fg, pill]);
  if (opacity <= 0.001) return null;
  return (
    <sprite position={position} scale={[height * aspect, height, 1]}>
      <spriteMaterial map={t} transparent opacity={opacity} depthTest={false} />
    </sprite>
  );
};

/** Vertical-gradient backdrop sphere. */
export const GradientSky: React.FC<{ top: string; mid: string; bottom: string; radius?: number }> = ({ top, mid, bottom, radius = 60 }) => {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 8;
    c.height = 256;
    const g = c.getContext("2d")!;
    const grad = g.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, top);
    grad.addColorStop(0.5, mid);
    grad.addColorStop(1, bottom);
    g.fillStyle = grad;
    g.fillRect(0, 0, 8, 256);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [top, mid, bottom]);
  return (
    <mesh>
      <sphereGeometry args={[radius, 32, 24]} />
      <meshBasicMaterial map={tex} side={THREE.BackSide} />
    </mesh>
  );
};
