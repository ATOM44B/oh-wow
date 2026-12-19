// 3D scene for "the tiny hole in airplane windows" (EP.24, 3D version).
// Everything is driven by the Remotion frame (no useFrame), so renders are deterministic.
import React, { useMemo } from "react";
import { useThree } from "@react-three/fiber";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import * as THREE from "three";
import type { Segment } from "../timing";

const W = 1.6; // window opening width
const H = 2.3; // window opening height
const R = 0.75; // corner radius
const HOLE_Y = -H / 2 + 0.32;
const ORANGE = "#FF6B00";
const INK = "#0B0B0C";

/** Rounded rectangle centred on 0,0 (as a Shape or as a hole Path). */
const rr = <T extends THREE.Path>(w: number, h: number, r: number, path: T): T => {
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

const ease = Easing.inOut(Easing.cubic);
/** Keyframe helper: [[frame, value], ...] with eased, clamped interpolation. */
const kf = (frame: number, keys: [number, number][]) =>
  interpolate(
    frame,
    keys.map((k) => k[0]),
    keys.map((k) => k[1]),
    { easing: ease, extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
const kf3 = (frame: number, keys: [number, [number, number, number]][]) =>
  [0, 1, 2].map((i) => kf(frame, keys.map(([f, v]) => [f, v[i]]))) as [number, number, number];

/** A pill-shaped text label drawn to a canvas, shown as a sprite. */
const useLabel = (text: string, bg: string, fg = "#FFFFFF") =>
  useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 640;
    c.height = 160;
    const g = c.getContext("2d")!;
    g.fillStyle = bg;
    g.beginPath();
    g.roundRect(8, 8, 624, 144, 72);
    g.fill();
    g.lineWidth = 10;
    g.strokeStyle = INK;
    g.stroke();
    g.fillStyle = fg;
    g.font = "700 78px Mali, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(text, 320, 86);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [text, bg, fg]);

const Label: React.FC<{ text: string; bg: string; fg?: string; position: [number, number, number]; opacity: number; scale?: number }> = ({
  text,
  bg,
  fg,
  position,
  opacity,
  scale = 1,
}) => {
  const map = useLabel(text, bg, fg);
  if (opacity <= 0.001) return null;
  return (
    <sprite position={position} scale={[1.2 * scale, 0.3 * scale, 1]}>
      <spriteMaterial map={map} transparent opacity={opacity} depthTest={false} />
    </sprite>
  );
};

const SkyBackdrop: React.FC<{ frame: number }> = ({ frame }) => {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 8;
    c.height = 256;
    const g = c.getContext("2d")!;
    const grad = g.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, "#4FA8EE");
    grad.addColorStop(0.42, "#9FD4FA");
    grad.addColorStop(0.5, "#CFEBFF");
    grad.addColorStop(0.58, "#9FD4FA");
    grad.addColorStop(1, "#5FB0EE");
    g.fillStyle = grad;
    g.fillRect(0, 0, 8, 256);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  // Puffy clouds drifting past the window.
  const clouds: [number, number, number, number][] = [
    [-3.5, 0.8, -6, 1.2],
    [1.5, -0.4, -7, 1.5],
    [5.5, 1.6, -6.5, 1.0],
    [-1, -1.8, -5.5, 0.9],
    [8.5, -0.9, -7, 1.3],
  ];
  const drift = frame * 0.012;
  return (
    <>
      <mesh>
        <sphereGeometry args={[45, 32, 24]} />
        <meshBasicMaterial map={tex} side={THREE.BackSide} />
      </mesh>
      {clouds.map(([x, y, z, s], i) => {
        const xx = ((x - drift + 12) % 24) - 12;
        return (
          <group key={i} position={[xx, y, z]} scale={s}>
            {[
              [0, 0, 0, 0.6],
              [0.55, 0.1, 0.05, 0.45],
              [-0.55, 0.05, 0.05, 0.42],
              [0.25, 0.35, 0, 0.42],
              [-0.25, 0.3, 0, 0.38],
            ].map(([a, b, c, r], j) => (
              <mesh key={j} position={[a, b, c]}>
                <sphereGeometry args={[r, 20, 14]} />
                <meshStandardMaterial color="#FFFFFF" emissive="#FFFFFF" emissiveIntensity={0.35} roughness={1} />
              </mesh>
            ))}
          </group>
        );
      })}
    </>
  );
};

/** One acrylic pane: tinted transparent body + solid coloured rim so it reads in 3D. */
const Pane: React.FC<{ z: number; rim: string; tint: string; hole?: boolean; glow?: number; opacity?: number }> = ({
  z,
  rim,
  tint,
  hole,
  glow = 0,
  opacity = 1,
}) => {
  const body = useMemo(() => {
    const s = rr(W - 0.04, H - 0.04, R - 0.02, new THREE.Shape());
    if (hole) {
      const p = new THREE.Path();
      p.absarc(0, HOLE_Y, 0.04, 0, Math.PI * 2, true);
      s.holes.push(p);
    }
    return new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false, curveSegments: 32 });
  }, [hole]);
  const ring = useMemo(() => {
    const s = rr(W - 0.04, H - 0.04, R - 0.02, new THREE.Shape());
    s.holes.push(rr(W - 0.14, H - 0.14, R - 0.07, new THREE.Path()));
    return new THREE.ExtrudeGeometry(s, { depth: 0.045, bevelEnabled: false, curveSegments: 32 });
  }, []);
  return (
    <group position={[0, 0, z]}>
      <mesh geometry={body}>
        <meshStandardMaterial
          color={tint}
          transparent
          opacity={0.32 * opacity}
          roughness={0.05}
          metalness={0}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <mesh geometry={ring}>
        <meshStandardMaterial color={rim} roughness={0.4} transparent opacity={opacity} emissive={ORANGE} emissiveIntensity={glow * 1.4} />
      </mesh>
    </group>
  );
};

/** Cabin wall with the window cut-out, plus the deep white window surround. */
const CabinWall: React.FC<{ opacity: number }> = ({ opacity }) => {
  const wall = useMemo(() => {
    const s = rr(12, 16, 0.05, new THREE.Shape());
    s.holes.push(rr(W + 0.44, H + 0.44, R + 0.21, new THREE.Path()));
    return new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: false, curveSegments: 40 });
  }, []);
  const surround = useMemo(() => {
    const s = rr(W + 0.44, H + 0.44, R + 0.21, new THREE.Shape());
    s.holes.push(rr(W, H, R, new THREE.Path()));
    return new THREE.ExtrudeGeometry(s, {
      depth: 0.55,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.04,
      bevelSegments: 3,
      curveSegments: 40,
    });
  }, []);
  if (opacity <= 0.001) return null;
  const t = opacity < 0.999;
  return (
    <group>
      <mesh geometry={wall} position={[0, 0, 0.45]}>
        <meshStandardMaterial color="#ECEAE5" roughness={0.85} transparent={t} opacity={opacity} />
      </mesh>
      <mesh geometry={surround} position={[0, 0, 0.1]}>
        <meshStandardMaterial color="#FAFAF8" roughness={0.6} transparent={t} opacity={opacity} />
      </mesh>
      {/* window shade, pulled almost all the way up */}
      <mesh position={[0, H / 2 - 0.05, 0.6]}>
        <boxGeometry args={[W + 0.2, 0.18, 0.04]} />
        <meshStandardMaterial color="#D9D6CF" roughness={0.8} transparent={t} opacity={opacity} />
      </mesh>
    </group>
  );
};

const Arrow: React.FC<{ position: [number, number, number]; opacity: number; len?: number }> = ({ position, opacity, len = 0.38 }) => {
  if (opacity <= 0.001) return null;
  // points toward -z (outwards, from cabin to sky)
  return (
    <group position={position} rotation={[-Math.PI / 2, 0, 0]}>
      <mesh position={[0, len / 2, 0]}>
        <cylinderGeometry args={[0.028, 0.028, len, 16]} />
        <meshStandardMaterial color={ORANGE} emissive={ORANGE} emissiveIntensity={0.25} transparent opacity={opacity} />
      </mesh>
      <mesh position={[0, len + 0.07, 0]}>
        <coneGeometry args={[0.075, 0.15, 20]} />
        <meshStandardMaterial color={ORANGE} emissive={ORANGE} emissiveIntensity={0.25} transparent opacity={opacity} />
      </mesh>
    </group>
  );
};

/** Deterministic pseudo-random numbers so every render is identical. */
const rand = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export const AirplaneWindowScene: React.FC<{ segments: Segment[] }> = ({ segments }) => {
  const frame = useCurrentFrame();
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const s = segments.map((x) => x.from);
  const end = segments[segments.length - 1].from + segments[segments.length - 1].duration;
  const [hook, b1, b2, b3, rev, out] = s;

  // How far the three panes are pulled apart (0 = real window, 1 = exploded view).
  const explode = kf(frame, [
    [b2 + 5, 0],
    [b2 + 45, 1],
    [rev + 60, 1],
    [rev + 100, 0],
  ]);
  const wallOpacity = kf(frame, [
    [b2 + 2, 1],
    [b2 + 30, 0],
    [rev + 75, 0],
    [rev + 105, 1],
  ]);

  const zInner = 0.3 + explode * 0.9;
  const zMiddle = 0.12;
  const zOuter = -0.02 - explode * 0.95;
  const gapZ = (zMiddle + zOuter) / 2;

  // Camera path, keyed to the narration segments.
  const pos = kf3(frame, [
    [hook, [1.2, 0.8, 19]],
    [b1 - 8, [0, 0.05, 13]],
    [b1 + 26, [0.25, HOLE_Y + 0.05, 3.4]],
    [b2 - 4, [0.2, HOLE_Y + 0.05, 3.1]],
    [b2 + 40, [8.2, 1.4, 6.6]],
    [b3 + 30, [9.6, 0.5, 2.6]],
    [rev - 2, [9.6, 0.3, 2.3]],
    [rev + 50, [4.8, 0.5, 8.5]],
    [rev + 110, [0, 0.05, 12.5]],
    [out, [0, 0.05, 13]],
    [end, [0, 0.2, 16]],
  ]);
  const look = kf3(frame, [
    [hook, [0, 0.1, 0]],
    [b1 - 8, [0, 0, 0]],
    [b1 + 26, [0, HOLE_Y, 0.1]],
    [b2 - 4, [0, HOLE_Y, 0.1]],
    [b2 + 40, [0, -0.1, -0.3]],
    [b3 + 30, [0, -0.2, -0.4]],
    [rev - 2, [0, -0.25, -0.4]],
    [rev + 110, [0, 0, 0]],
    [end, [0, 0, 0]],
  ]);
  camera.position.set(...pos);
  camera.lookAt(...look);
  // Push the picture down so the window sits below the captions.
  camera.setViewOffset(1080, 1920, 0, -170, 1080, 1920);
  camera.updateProjectionMatrix();

  // Pulsing ring around the hole.
  const ringOn = kf(frame, [
    [b1 + 10, 0],
    [b1 + 24, 1],
    [b3 + 20, 1],
    [b3 + 40, 0],
  ]);
  const pulse = 1 + 0.18 * Math.sin(frame / 4);

  // Labels.
  const labels = kf(frame, [
    [b2 + 40, 0],
    [b2 + 55, 1],
    [rev + 50, 1],
    [rev + 65, 0],
  ]);

  // Cabin air flowing through the hole into the gap (beat 3).
  const airOn = kf(frame, [
    [b3 + 5, 0],
    [b3 + 15, 1],
    [rev - 5, 1],
    [rev + 5, 0],
  ]);
  const arrowsOn = kf(frame, [
    [b3 + 35, 0],
    [b3 + 50, 1],
    [rev + 10, 1],
    [rev + 25, 0],
  ]);
  const outerGlow = kf(frame, [
    [b3 + 45, 0],
    [b3 + 60, 0.45],
    [rev + 5, 0.45],
    [rev + 25, 0],
  ]);
  const push = 0.04 * Math.max(0, Math.sin((frame - b3) / 6)) * arrowsOn;

  // Fog in the gap clears as moisture leaves through the hole (reveal).
  const fog = kf(frame, [
    [rev - 10, 0],
    [rev, 0.6],
    [rev + 20, 0.6],
    [rev + 90, 0],
  ]);
  const dropletsOn = kf(frame, [
    [rev, 0],
    [rev + 8, 1],
    [rev + 95, 1],
    [rev + 110, 0],
  ]);

  const air = Array.from({ length: 26 }, (_, i) => {
    const speed = 0.012 + rand(i) * 0.01;
    const t = (((frame - b3) * speed + rand(i + 50)) % 1 + 1) % 1; // 0..1 loop
    const sx = (rand(i + 7) - 0.5) * 1.6;
    const sy = (rand(i + 9) - 0.5) * 2.0;
    let p: [number, number, number];
    if (t < 0.6) {
      // from the cabin toward the hole
      const k = t / 0.6;
      p = [sx * (1 - k), sy * (1 - k) + HOLE_Y * k, zInner + 1.2 - (zInner + 1.2 - zMiddle) * k];
    } else {
      // spreading into the gap behind the middle pane
      const k = (t - 0.6) / 0.4;
      p = [sx * k * 0.8, HOLE_Y + (sy + 0.4) * k * 0.7, zMiddle - (zMiddle - gapZ) * k];
    }
    return p;
  });

  const drops = Array.from({ length: 22 }, (_, i) => {
    const start: [number, number, number] = [(rand(i + 3) - 0.5) * 1.2, (rand(i + 5) - 0.5) * 1.8, gapZ + (rand(i + 11) - 0.5) * 0.4];
    const delay = rand(i + 13) * 45;
    const k = Math.min(1, Math.max(0, (frame - rev - 15 - delay) / 40));
    const k2 = Math.min(1, Math.max(0, (frame - rev - 55 - delay) / 30));
    const hole: [number, number, number] = [0, HOLE_Y, zMiddle];
    const x = start[0] + (hole[0] - start[0]) * ease(k);
    const y = start[1] + (hole[1] - start[1]) * ease(k);
    const z = start[2] + (hole[2] - start[2]) * ease(k) + k2 * 1.4;
    return { p: [x, y - k2 * 0.4, z] as [number, number, number], o: 1 - k2 };
  });

  return (
    <>
      <ambientLight intensity={0.85} />
      <hemisphereLight args={["#FFFFFF", "#C9D6E3", 0.6]} />
      <directionalLight position={[3, 5, 6]} intensity={1.4} />
      <directionalLight position={[-4, 2, -3]} intensity={0.5} />

      <SkyBackdrop frame={frame} />

      <Pane z={zOuter - push} rim="#2F6FB3" tint="#9FD0FF" glow={outerGlow} />
      <Pane z={zMiddle} rim={ORANGE} tint="#FFE3CC" hole />
      <Pane z={zInner} rim="#8BB8DD" tint="#E6F3FF" />

      {/* the tiny hole, made easy to see */}
      <mesh position={[0, HOLE_Y, zMiddle + 0.05]}>
        <ringGeometry args={[0.04, 0.06, 32]} />
        <meshBasicMaterial color={INK} side={THREE.DoubleSide} />
      </mesh>
      {ringOn > 0.001 ? (
        <mesh position={[0, HOLE_Y, zMiddle + 0.07]} scale={pulse}>
          <torusGeometry args={[0.14, 0.018, 12, 48]} />
          <meshBasicMaterial color={ORANGE} transparent opacity={ringOn} />
        </mesh>
      ) : null}

      {/* fog inside the gap */}
      {fog > 0.001 ? (
        <mesh position={[0, 0, gapZ]}>
          <shapeGeometry args={[rr(W - 0.1, H - 0.1, R - 0.05, new THREE.Shape()), 32]} />
          <meshStandardMaterial color="#FFFFFF" transparent opacity={fog} depthWrite={false} side={THREE.DoubleSide} roughness={1} />
        </mesh>
      ) : null}

      {airOn > 0.001
        ? air.map((p, i) => (
            <mesh key={i} position={p}>
              <sphereGeometry args={[0.035, 12, 10]} />
              <meshStandardMaterial color={ORANGE} emissive={ORANGE} emissiveIntensity={0.4} transparent opacity={airOn} />
            </mesh>
          ))
        : null}

      <Arrow position={[0, 0.55, gapZ + 0.18]} opacity={arrowsOn} />
      <Arrow position={[0, 0.0, gapZ + 0.18]} opacity={arrowsOn} />
      <Arrow position={[0, -0.55, gapZ + 0.18]} opacity={arrowsOn} />

      {dropletsOn > 0.001
        ? drops.map((d, i) => (
            <mesh key={i} position={d.p}>
              <sphereGeometry args={[0.04, 14, 10]} />
              <meshStandardMaterial color="#4FA3E8" roughness={0.1} transparent opacity={dropletsOn * d.o} />
            </mesh>
          ))
        : null}

      <CabinWall opacity={wallOpacity} />

      <Label text="OUTER" bg="#2F6FB3" position={[0, -H / 2 - 0.42, zOuter]} opacity={labels} scale={0.72} />
      <Label text="MIDDLE" bg={ORANGE} position={[0, -H / 2 - 0.42, zMiddle]} opacity={labels} scale={0.72} />
      <Label text="INNER" bg="#8BB8DD" fg={INK} position={[0, -H / 2 - 0.42, zInner]} opacity={labels} scale={0.72} />
    </>
  );
};
