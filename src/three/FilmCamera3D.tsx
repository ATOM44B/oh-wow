// 3D scene for "how a film camera works" (EP.26).
// Stages: camera body → shutter → upside-down image → silver crystals → negative → invisible latent image.
import React, { useMemo } from "react";
import { useThree } from "@react-three/fiber";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import type { Segment } from "../timing";
import { aimCamera, ease, GradientSky, INK, kf, kf3, ORANGE, rand, rr, TextSprite, window01 } from "./kit";

const SILVER = "#C9CDD3";
const LEATHER = "#1E1E22";
const FILM = "#B8692E";
const LIGHT = "#FFD23F";

const Stage: React.FC<{ s: number; children: React.ReactNode }> = ({ s, children }) => {
  if (s <= 0.001) return null;
  const k = ease(s);
  return <group scale={[k, k, k]}>{children}</group>;
};

/** Sun over hills, as brightness 0..1 at (u, v) in 0..1 (v = 0 at the bottom). */
const picture = (u: number, v: number) => {
  const dx = u - 0.7;
  const dy = v - 0.7;
  if (dx * dx + dy * dy < 0.03) return 1;
  if (v < 0.32 + 0.12 * Math.sin(u * 7)) return 0.15;
  return 0.5 + 0.3 * v;
};

/** Canvas textures for the film frame: the negative and a faint "ghost" of the hidden picture. */
const useFrameTextures = () =>
  useMemo(() => {
    const W = 320;
    const H = 220;
    const draw = (kind: "negative" | "ghost") => {
      const c = document.createElement("canvas");
      c.width = W;
      c.height = H;
      const g = c.getContext("2d")!;
      if (kind === "negative") {
        g.fillStyle = "#3A2414";
        g.fillRect(0, 0, W, H);
        g.fillStyle = "#120B06";
        g.beginPath();
        g.arc(W * 0.7, H * 0.3, H * 0.17, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = "#E7A066";
        g.beginPath();
        g.moveTo(0, H);
        for (let x = 0; x <= W; x += 8) g.lineTo(x, H - H * (0.32 + 0.12 * Math.sin((x / W) * 7)));
        g.lineTo(W, H);
        g.closePath();
        g.fill();
      } else {
        g.clearRect(0, 0, W, H);
        g.strokeStyle = "#FFFFFF";
        g.lineWidth = 6;
        g.setLineDash([14, 12]);
        g.beginPath();
        g.arc(W * 0.7, H * 0.3, H * 0.17, 0, Math.PI * 2);
        g.stroke();
        g.beginPath();
        for (let x = 0; x <= W; x += 8) {
          const y = H - H * (0.32 + 0.12 * Math.sin((x / W) * 7));
          if (x === 0) g.moveTo(x, y);
          else g.lineTo(x, y);
        }
        g.stroke();
      }
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    };
    return { negative: draw("negative"), ghost: draw("ghost") };
  }, []);

/** A classic 35mm-style rangefinder body, lens facing +z (no brand marks). */
const FilmCameraBody: React.FC = () => {
  const body = useMemo(
    () =>
      new THREE.ExtrudeGeometry(rr(3.3, 1.7, 0.22, new THREE.Shape()), {
        depth: 0.85,
        bevelEnabled: true,
        bevelThickness: 0.06,
        bevelSize: 0.06,
        bevelSegments: 4,
        curveSegments: 16,
      }),
    [],
  );
  return (
    <group>
      <mesh geometry={body} position={[0, -0.15, -0.42]}>
        <meshStandardMaterial color={LEATHER} roughness={0.85} />
      </mesh>
      {/* silver top plate */}
      <mesh position={[0, 0.85, 0]}>
        <boxGeometry args={[3.42, 0.42, 1.0]} />
        <meshStandardMaterial color={SILVER} metalness={0.7} roughness={0.28} />
      </mesh>
      {/* silver bottom plate */}
      <mesh position={[0, -1.05, 0]}>
        <boxGeometry args={[3.42, 0.16, 1.0]} />
        <meshStandardMaterial color={SILVER} metalness={0.7} roughness={0.28} />
      </mesh>
      {/* viewfinder windows */}
      <mesh position={[-1.15, 0.86, 0.51]}>
        <boxGeometry args={[0.55, 0.24, 0.02]} />
        <meshStandardMaterial color="#2C3E55" roughness={0.1} metalness={0.3} />
      </mesh>
      <mesh position={[0.95, 0.86, 0.51]}>
        <boxGeometry args={[0.28, 0.2, 0.02]} />
        <meshStandardMaterial color="#2C3E55" roughness={0.1} metalness={0.3} />
      </mesh>
      {/* rewind knob */}
      <mesh position={[-1.3, 1.16, 0]}>
        <cylinderGeometry args={[0.24, 0.24, 0.22, 32]} />
        <meshStandardMaterial color={SILVER} metalness={0.7} roughness={0.3} />
      </mesh>
      {/* shutter button and advance lever */}
      <mesh position={[1.05, 1.13, 0.15]}>
        <cylinderGeometry args={[0.12, 0.14, 0.16, 24]} />
        <meshStandardMaterial color={ORANGE} roughness={0.4} />
      </mesh>
      <mesh position={[1.42, 1.1, -0.05]} rotation={[0, 0.5, 0]}>
        <boxGeometry args={[0.7, 0.06, 0.14]} />
        <meshStandardMaterial color={SILVER} metalness={0.7} roughness={0.3} />
      </mesh>
      {/* lens */}
      <mesh position={[0.1, -0.1, 0.55]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.72, 0.72, 0.3, 48]} />
        <meshStandardMaterial color={SILVER} metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[0.1, -0.1, 1.0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.6, 0.64, 0.7, 48]} />
        <meshStandardMaterial color="#141416" roughness={0.5} />
      </mesh>
      {[0.8, 0.95, 1.1].map((z) => (
        <mesh key={z} position={[0.1, -0.1, z]}>
          <torusGeometry args={[0.63, 0.03, 8, 48]} />
          <meshStandardMaterial color="#2A2A2E" roughness={0.6} />
        </mesh>
      ))}
      <mesh position={[0.1, -0.1, 1.36]}>
        <torusGeometry args={[0.56, 0.04, 12, 48]} />
        <meshStandardMaterial color={ORANGE} roughness={0.4} />
      </mesh>
      <mesh position={[0.1, -0.1, 1.36]}>
        <circleGeometry args={[0.52, 48]} />
        <meshStandardMaterial color="#3E6E9C" roughness={0.08} metalness={0.4} emissive="#1B3A5C" emissiveIntensity={0.4} />
      </mesh>
      <mesh position={[-0.1, 0.1, 1.37]}>
        <circleGeometry args={[0.11, 24]} />
        <meshBasicMaterial color="#FFFFFF" transparent opacity={0.7} />
      </mesh>
    </group>
  );
};

/** A film strip piece with sprocket holes; `frames` frame windows along x. */
const FilmStrip: React.FC<{ width: number; height: number; color?: string }> = ({ width, height, color = FILM }) => {
  const holes = Math.floor(width / 0.32);
  return (
    <group>
      <mesh>
        <boxGeometry args={[width, height, 0.05]} />
        <meshStandardMaterial color={color} roughness={0.35} />
      </mesh>
      {Array.from({ length: holes }, (_, i) => {
        const x = -width / 2 + 0.16 + i * 0.32;
        return (
          <React.Fragment key={i}>
            <mesh position={[x, height / 2 - 0.16, 0.03]}>
              <boxGeometry args={[0.16, 0.13, 0.01]} />
              <meshBasicMaterial color="#F2EEE8" />
            </mesh>
            <mesh position={[x, -height / 2 + 0.16, 0.03]}>
              <boxGeometry args={[0.16, 0.13, 0.01]} />
              <meshBasicMaterial color="#F2EEE8" />
            </mesh>
          </React.Fragment>
        );
      })}
    </group>
  );
};

const ShutterStage: React.FC<{ frame: number; start: number }> = ({ frame, start }) => {
  // Two quick open-close clicks.
  const open = Math.max(
    kf(frame, [
      [start + 30, 0],
      [start + 38, 1],
      [start + 52, 1],
      [start + 60, 0],
    ]),
    kf(frame, [
      [start + 84, 0],
      [start + 92, 1],
      [start + 104, 1],
      [start + 112, 0],
    ]),
  );
  const gw = 2.4;
  const gh = 1.6;
  return (
    <group>
      {/* film behind the gate, glowing when exposed */}
      <group position={[0, 0, -0.35]}>
        <FilmStrip width={4.6} height={2.4} />
        <mesh position={[0, 0, 0.04]}>
          <planeGeometry args={[gw, gh]} />
          <meshStandardMaterial color={FILM} emissive="#FFE7A3" emissiveIntensity={open * 1.4} />
        </mesh>
      </group>
      {/* gate frame */}
      {[
        [0, gh / 2 + 0.25, gw + 1.0, 0.5],
        [0, -gh / 2 - 0.25, gw + 1.0, 0.5],
        [gw / 2 + 0.25, 0, 0.5, gh],
        [-gw / 2 - 0.25, 0, 0.5, gh],
      ].map(([x, y, w, h], k) => (
        <mesh key={k} position={[x, y, 0]}>
          <boxGeometry args={[w, h, 0.14]} />
          <meshStandardMaterial color="#2A2B30" metalness={0.4} roughness={0.5} />
        </mesh>
      ))}
      {/* curtains: top slides up, bottom slides down */}
      <mesh position={[0, gh / 4 + (open * gh) / 2, 0.1]}>
        <boxGeometry args={[gw + 0.1, gh / 2 + 0.02, 0.04]} />
        <meshStandardMaterial color="#111114" roughness={0.4} metalness={0.3} />
      </mesh>
      <mesh position={[0, -gh / 4 - (open * gh) / 2, 0.1]}>
        <boxGeometry args={[gw + 0.1, gh / 2 + 0.02, 0.04]} />
        <meshStandardMaterial color="#111114" roughness={0.4} metalness={0.3} />
      </mesh>
      {/* light rushing in */}
      {open > 0.01 ? (
        <mesh position={[0, 0, 1.3]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.95, 0.8, 2.4, 40, 1, true]} />
          <meshBasicMaterial color={LIGHT} transparent opacity={0.28 * open} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      ) : null}
      <TextSprite text="SHUTTER" position={[0, -gh / 2 - 0.85, 0.3]} height={0.34} bg="#FFFFFF" />
      <TextSprite text="1/125 s" position={[gw / 2 + 0.2, gh / 2 + 0.75, 0.3]} height={0.3} bg={ORANGE} fg="#FFFFFF" opacity={open} />
    </group>
  );
};

const Tree: React.FC<{ flat?: boolean }> = ({ flat }) => (
  <group scale={flat ? [1, 1, 0.08] : [1, 1, 1]}>
    <mesh position={[0, 0.35, 0]}>
      <cylinderGeometry args={[0.12, 0.15, 0.7, 12]} />
      <meshStandardMaterial color="#7A4B2A" roughness={0.8} />
    </mesh>
    <mesh position={[0, 1.15, 0]}>
      <coneGeometry args={[0.6, 1.0, 20]} />
      <meshStandardMaterial color="#2FA35A" roughness={0.6} />
    </mesh>
    <mesh position={[0, 1.7, 0]}>
      <coneGeometry args={[0.45, 0.8, 20]} />
      <meshStandardMaterial color="#3CB86A" roughness={0.6} />
    </mesh>
  </group>
);

const Ray: React.FC<{ a: THREE.Vector3; b: THREE.Vector3; p: number; color: string }> = ({ a, b, p, color }) => {
  if (p <= 0.001) return null;
  const end = a.clone().lerp(b, p);
  const mid = a.clone().add(end).multiplyScalar(0.5);
  const len = a.distanceTo(end);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), end.clone().sub(a).normalize());
  return (
    <mesh position={mid} quaternion={q}>
      <cylinderGeometry args={[0.035, 0.035, len, 8]} />
      <meshBasicMaterial color={color} />
    </mesh>
  );
};

const LensStage: React.FC<{ frame: number; start: number }> = ({ frame, start }) => {
  const treeX = -3.0;
  const lensX = 0;
  const filmX = 2.4;
  const top = new THREE.Vector3(treeX, 2.0, 0);
  const base = new THREE.Vector3(treeX, 0.05, 0);
  const lens = new THREE.Vector3(lensX, 1.0, 0);
  // straight lines through the lens centre: image height scales by filmX / |treeX|
  const m = (filmX - lensX) / (lensX - treeX);
  const imgTop = new THREE.Vector3(filmX, 1.0 - (2.0 - 1.0) * m, 0);
  const imgBase = new THREE.Vector3(filmX, 1.0 + (1.0 - 0.05) * m, 0);
  const r1 = kf(frame, [
    [start + 12, 0],
    [start + 40, 1],
  ]);
  const r2 = kf(frame, [
    [start + 40, 0],
    [start + 62, 1],
  ]);
  const r3 = kf(frame, [
    [start + 22, 0],
    [start + 50, 1],
  ]);
  const r4 = kf(frame, [
    [start + 50, 0],
    [start + 72, 1],
  ]);
  const img = kf(frame, [
    [start + 66, 0],
    [start + 84, 1],
  ]);
  return (
    <group position={[0.3, -1.0, 0]}>
      <group position={[treeX, 0, 0]}>
        <Tree />
      </group>
      {/* lens */}
      <mesh position={lens} rotation={[0, 0, Math.PI / 2]} scale={[1, 0.25, 1]}>
        <sphereGeometry args={[0.85, 32, 20]} />
        <meshStandardMaterial color="#9CCBF0" transparent opacity={0.55} roughness={0.05} depthWrite={false} />
      </mesh>
      <mesh position={lens} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[0.85, 0.05, 12, 48]} />
        <meshStandardMaterial color={ORANGE} />
      </mesh>
      {/* film plane */}
      <mesh position={[filmX + 0.05, 1.0, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <boxGeometry args={[1.4, 2.2, 0.06]} />
        <meshStandardMaterial color={FILM} roughness={0.4} />
      </mesh>
      {/* rays */}
      <Ray a={top} b={lens} p={r1} color={LIGHT} />
      <Ray a={lens} b={imgTop} p={r2} color={LIGHT} />
      <Ray a={base} b={lens} p={r3} color="#FF9A3C" />
      <Ray a={lens} b={imgBase} p={r4} color="#FF9A3C" />
      {/* upside-down image on the film */}
      {img > 0.001 ? (
        <group position={[filmX - 0.03, imgBase.y, 0]} rotation={[0, -Math.PI / 2, Math.PI]} scale={[m * img, m * img, m * img]}>
          <Tree flat />
        </group>
      ) : null}
      <TextSprite text="LENS" position={[lensX, -0.35, 0.4]} height={0.3} bg="#FFFFFF" />
      <TextSprite text="upside down!" position={[filmX, 2.55, 0.4]} height={0.32} bg={ORANGE} fg="#FFFFFF" opacity={img} />
    </group>
  );
};

/** The film emulsion: silver crystals that get hit by light, then developed into a negative. */
const CrystalStage: React.FC<{ frame: number; b3: number; b4: number }> = ({ frame, b3, b4 }) => {
  const cols = 15;
  const rows = 10;
  const pitch = 0.27;
  const oct = useMemo(() => new THREE.OctahedronGeometry(0.1, 0), []);
  const develop = kf(frame, [
    [b4 + 30, 0],
    [b4 + 110, 1],
  ]);
  const items = [];
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      const k = i * rows + j;
      const u = i / (cols - 1);
      const v = j / (rows - 1);
      const hit = rand(k * 3 + 1) < picture(u, v);
      const x = (i - (cols - 1) / 2) * pitch + (rand(k) - 0.5) * 0.08;
      const y = (j - (rows - 1) / 2) * pitch + (rand(k + 7) - 0.5) * 0.08;
      // light arrives row by row from the top
      const tHit = b3 + 30 + (rows - 1 - j) * 5 + rand(k + 3) * 10;
      const sparkle = hit ? kf(frame, [[tHit, 0], [tHit + 6, 1], [tHit + 22, 0.25]]) * (1 - develop) : 0;
      // photon falling onto this crystal
      const fall = hit && frame > tHit - 20 && frame < tHit ? (frame - (tHit - 20)) / 20 : -1;
      // developing: hit → black and bigger; not hit → washed away
      const d = kf(frame, [[b4 + 30 + (i + j) * 2, 0], [b4 + 60 + (i + j) * 2, 1]]);
      const s = hit ? 1 + d * 0.6 : 1 - d;
      const col = new THREE.Color(SILVER).lerp(new THREE.Color("#0E0E10"), hit ? d : 0);
      items.push(
        <React.Fragment key={k}>
          {s > 0.02 ? (
            <mesh geometry={oct} position={[x, y, 0.1]} rotation={[rand(k + 1) * 3, rand(k + 2) * 3, 0]} scale={[s, s, s]}>
              <meshStandardMaterial color={col} metalness={0.75 * (1 - (hit ? d : 0))} roughness={0.25 + (hit ? d * 0.5 : 0)} emissive={LIGHT} emissiveIntensity={sparkle * 0.9} />
            </mesh>
          ) : null}
          {fall >= 0 ? (
            <mesh position={[x, y + 0.2, 0.1 + (1 - fall) * 2.4]}>
              <sphereGeometry args={[0.055, 10, 8]} />
              <meshStandardMaterial color={LIGHT} emissive={LIGHT} emissiveIntensity={1} />
            </mesh>
          ) : null}
        </React.Fragment>,
      );
    }
  }
  const labelA = window01(frame, b3 + 20, b4 + 10, 10);
  const labelB = kf(frame, [[b4 + 100, 0], [b4 + 115, 1]]);
  return (
    <group>
      <mesh>
        <boxGeometry args={[cols * pitch + 0.4, rows * pitch + 0.4, 0.1]} />
        <meshStandardMaterial color={FILM} roughness={0.4} transparent opacity={1 - develop * 0.35} />
      </mesh>
      {items}
      <TextSprite text="silver crystals" position={[0, -(rows * pitch) / 2 - 0.55, 0.4]} height={0.32} bg="#FFFFFF" opacity={labelA} />
      <TextSprite text="NEGATIVE" position={[0, -(rows * pitch) / 2 - 0.55, 0.4]} height={0.36} bg={INK} fg="#FFFFFF" opacity={labelB} />
    </group>
  );
};

const LatentStage: React.FC<{ frame: number; start: number }> = ({ frame, start }) => {
  const tex = useFrameTextures();
  const ghost = kf(frame, [
    [start + 40, 0],
    [start + 60, 1],
  ]) * (0.55 + 0.25 * Math.sin((frame - start) / 6));
  const wipe = kf(frame, [
    [start + 150, 0],
    [start + 200, 1],
  ]);
  tex.negative.repeat.set(Math.max(wipe, 0.001), 1);
  const fw = 1.55;
  const fh = 1.05;
  const labelA = window01(frame, start + 30, start + 158, 12);
  const labelB = kf(frame, [[start + 196, 0], [start + 210, 1]]);
  return (
    <group>
      <FilmStrip width={5.6} height={1.75} />
      {[-1.8, 0, 1.8].map((x) => (
        <mesh key={x} position={[x, 0, 0.035]}>
          <planeGeometry args={[fw, fh]} />
          <meshStandardMaterial color="#C77A3C" roughness={0.4} />
        </mesh>
      ))}
      {/* the hidden picture: a pulsing dotted outline */}
      {ghost > 0.01 && wipe < 0.99 ? (
        <mesh position={[0, 0, 0.05]}>
          <planeGeometry args={[fw, fh]} />
          <meshBasicMaterial map={tex.ghost} transparent opacity={ghost * (1 - wipe)} depthWrite={false} />
        </mesh>
      ) : null}
      {/* developer wipe reveals the negative */}
      {wipe > 0.001 ? (
        <mesh position={[-fw / 2 + (fw * wipe) / 2, 0, 0.06]}>
          <planeGeometry args={[fw * wipe, fh]} />
          <meshStandardMaterial
            map={tex.negative}
            roughness={0.4}
          />
        </mesh>
      ) : null}
      <TextSprite text="invisible!" position={[0, 1.35, 0.4]} height={0.38} bg={ORANGE} fg="#FFFFFF" opacity={labelA} />
      <TextSprite text="latent image" position={[0, -1.35, 0.4]} height={0.3} bg="#FFFFFF" opacity={labelA} />
      <TextSprite text="developed!" position={[0, -1.35, 0.4]} height={0.32} bg={INK} fg="#FFFFFF" opacity={labelB} />
    </group>
  );
};

export const FilmCameraScene: React.FC<{ segments: Segment[] }> = ({ segments }) => {
  const frame = useCurrentFrame();
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const [hook, b1, b2, b3, b4, rev, out] = segments.map((x) => x.from);
  const end = out + segments[segments.length - 1].duration;

  const sA = Math.max(window01(frame, -20, b1 + 12), window01(frame, out - 14, end + 30));
  const sB = window01(frame, b1 - 6, b2 + 10);
  const sC = window01(frame, b2 - 6, b3 + 10);
  const sD = window01(frame, b3 - 6, rev + 10);
  const sF = window01(frame, rev - 6, out + 10);

  const pos = kf3(frame, [
    [hook, [3.6, 1.8, 16.0]],
    [b1 - 14, [1.0, 0.6, 14.0]],
    [b1 + 24, [3.0, 1.6, 18.5]],
    [b2 - 20, [1.2, 0.6, 17.5]],
    [b2 + 22, [0.6, 1.6, 19.0]],
    [b3 - 14, [-0.2, 1.2, 18.0]],
    [b3 + 22, [2.0, 3.8, 15.5]],
    [b4 - 10, [1.0, 3.0, 14.8]],
    [b4 + 40, [0, 1.2, 15.5]],
    [rev - 14, [0.5, 0.8, 15.0]],
    [rev + 24, [0, 0.6, 15.0]],
    [rev + 160, [0, 0.4, 13.8]],
    [out - 6, [0, 0.4, 13.6]],
    [out + 24, [2.8, 1.0, 15.0]],
    [end, [0.8, 0.6, 16.5]],
  ]);
  const look = kf3(frame, [
    [hook, [0.2, 0.1, 0]],
    [b1 + 24, [0, 0, 0]],
    [b2 + 22, [0, 0.1, 0]],
    [b3 + 22, [0, 0, 0]],
    [rev + 24, [0, 0, 0]],
    [end, [0.2, 0.1, 0]],
  ]);
  aimCamera(camera, pos, look);

  const spin = -0.5 + 0.4 * Math.sin(frame / 50);

  return (
    <>
      <ambientLight intensity={0.75} />
      <hemisphereLight args={["#FFFFFF", "#B8C4D4", 0.55]} />
      <directionalLight position={[4, 6, 8]} intensity={1.35} />
      <directionalLight position={[-5, 3, -4]} intensity={0.45} />
      <GradientSky top="#F6F2EC" mid="#E8DED2" bottom="#CDBBA6" />

      <Stage s={sA}>
        <group rotation={[0.12, spin, 0]} scale={0.9}>
          <FilmCameraBody />
        </group>
      </Stage>
      <Stage s={sB}>
        <group rotation={[0, -0.25, 0]}>
          <ShutterStage frame={frame} start={b1} />
        </group>
      </Stage>
      <Stage s={sC}>
        <group rotation={[0, 0.6, 0]}>
          <LensStage frame={frame} start={b2} />
        </group>
      </Stage>
      <Stage s={sD}>
        <CrystalStage frame={frame} b3={b3} b4={b4} />
      </Stage>
      <Stage s={sF}>
        <LatentStage frame={frame} start={rev} />
      </Stage>
    </>
  );
};
