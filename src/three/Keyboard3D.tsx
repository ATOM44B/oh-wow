// 3D scene for "why do F and J have tiny bumps?" (EP.31).
// Stages: keyboard + glowing bumps → hands on the home row → finger feels the F bump →
// short reaches from J → 1888 typewriter → number-pad 5 bump → wide finale.
import React from "react";
import { useThree } from "@react-three/fiber";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import type { Segment } from "../timing";
import { aimCamera, ease, GradientSky, kf, kf3, ORANGE, rand, TextSprite, window01 } from "./kit";

const S = 0.5; // world units per key
const CAP = "#2B2F3A";
const CAP_TOP = "#3A3F4D";
const SKIN = "#F2C29C";
const SKIN_D = "#E0A97F";

type Key = { id: string; label: string; x: number; z: number; w: number; d: number };

/** ANSI-style board, local units (1 = one key). x: left edge -7.5 … numpad right edge 12. z: row 0 (back) … 4 (front). */
const KEYS: Key[] = (() => {
  const out: Key[] = [];
  const row = (r: number, items: [string, number, string?][]) => {
    let x = -7.5;
    for (const [label, w, id] of items) {
      out.push({ id: id ?? label, label, x: x + w / 2, z: r - 2, w, d: 1 });
      x += w;
    }
  };
  row(0, [["`", 1], ["1", 1], ["2", 1], ["3", 1], ["4", 1], ["5", 1], ["6", 1], ["7", 1], ["8", 1], ["9", 1], ["0", 1], ["-", 1], ["=", 1], ["Back", 2]]);
  row(1, [["Tab", 1.5], ..."QWERTYUIOP[]".split("").map((c) => [c, 1] as [string, number]), ["\\", 1.5]]);
  row(2, [["Caps", 1.75], ..."ASDFGHJKL;'".split("").map((c) => [c, 1] as [string, number]), ["Enter", 2.25]]);
  row(3, [["Shift", 2.25, "LShift"], ..."ZXCVBNM,./".split("").map((c) => [c, 1] as [string, number]), ["Shift", 2.75, "RShift"]]);
  row(4, [["Ctrl", 1.25, "LCtrl"], ["Win", 1.25, "LWin"], ["Alt", 1.25, "LAlt"], ["", 6.25, "Space"], ["Alt", 1.25, "RAlt"], ["Fn", 1.25], ["Menu", 1.25], ["Ctrl", 1.25, "RCtrl"]]);
  // number pad
  const np = (label: string, cx: number, r: number, w = 1, d = 1) => out.push({ id: "np" + label, label, x: cx, z: r - 2 + (d - 1) / 2, w, d });
  np("Num", 8.5, 0); np("/", 9.5, 0); np("*", 10.5, 0); np("-", 11.5, 0);
  np("7", 8.5, 1); np("8", 9.5, 1); np("9", 10.5, 1); np("+", 11.5, 1, 1, 2);
  np("4", 8.5, 2); np("5", 9.5, 2); np("6", 10.5, 2);
  np("1", 8.5, 3); np("2", 9.5, 3); np("3", 10.5, 3); np("Ent", 11.5, 3, 1, 2);
  np("0", 9, 4, 2); np(".", 10.5, 4);
  return out;
})();
const KEY = Object.fromEntries(KEYS.map((k) => [k.id, k]));
/** World position of a key's top centre. */
const top = (id: string): [number, number, number] => [KEY[id].x * S, 0.42, KEY[id].z * S];

const texCache = new Map<string, THREE.CanvasTexture>();
const legend = (label: string, w: number) => {
  const k = label + "|" + w;
  const hit = texCache.get(k);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = Math.round(128 * w);
  c.height = 128;
  const g = c.getContext("2d")!;
  g.fillStyle = "#E9ECF3";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = `700 ${label.length > 1 ? 34 : 60}px Mali, sans-serif`;
  g.fillText(label, c.width / 2, 64);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  texCache.set(k, t);
  return t;
};

const Stage: React.FC<{ s: number; children: React.ReactNode }> = ({ s, children }) => {
  if (s <= 0.001) return null;
  const k = ease(s);
  return <group scale={[k, k, k]}>{children}</group>;
};

const BUMPS = new Set(["F", "J", "np5"]);

const KeyCap: React.FC<{ k: Key; glow: number; press: number; bumpGlow: number }> = ({ k, glow, press, bumpGlow }) => {
  const w = k.w * S;
  const d = k.d * S;
  const col = new THREE.Color(CAP).lerp(new THREE.Color(ORANGE), glow);
  const colTop = new THREE.Color(CAP_TOP).lerp(new THREE.Color("#FF9A4D"), glow);
  const y = -0.035 * press;
  return (
    <group position={[k.x * S, y, k.z * S]}>
      <mesh position={[0, 0.27, 0]}>
        <boxGeometry args={[w - 0.05, 0.2, d - 0.05]} />
        <meshStandardMaterial color={col} roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.385, -0.01]}>
        <boxGeometry args={[w - 0.11, 0.04, d - 0.12]} />
        <meshStandardMaterial color={colTop} roughness={0.5} />
      </mesh>
      {k.label ? (
        <mesh position={[0, 0.407, -0.03]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[w - 0.12, 0.38]} />
          <meshBasicMaterial map={legend(k.label, (w - 0.12) / 0.38)} transparent depthWrite={false} />
        </mesh>
      ) : null}
      {BUMPS.has(k.id) ? (
        <group position={[0, 0.412, 0.13]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <capsuleGeometry args={[0.016, 0.11, 4, 10]} />
            <meshStandardMaterial color={new THREE.Color("#E9ECF3").lerp(new THREE.Color(ORANGE), bumpGlow)} emissive={ORANGE} emissiveIntensity={bumpGlow * 1.2} />
          </mesh>
          {bumpGlow > 0.05 ? (
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <capsuleGeometry args={[0.05, 0.12, 4, 10]} />
              <meshBasicMaterial color={ORANGE} transparent opacity={0.3 * bumpGlow} depthWrite={false} />
            </mesh>
          ) : null}
        </group>
      ) : null}
    </group>
  );
};

const Keyboard: React.FC<{ glow: (id: string) => number; press: (id: string) => number; bumpGlow: number }> = ({ glow, press, bumpGlow }) => (
  <group>
    <mesh position={[2.25 * S, 0.08, 0]}>
      <boxGeometry args={[20.4 * S, 0.22, 5.6 * S]} />
      <meshStandardMaterial color="#1A1C22" roughness={0.7} />
    </mesh>
    {KEYS.map((k) => (
      <KeyCap key={k.id} k={k} glow={glow(k.id)} press={press(k.id)} bumpGlow={BUMPS.has(k.id) ? bumpGlow : 0} />
    ))}
  </group>
);

/** A rounded limb segment between two points. */
const Limb: React.FC<{ a: THREE.Vector3; b: THREE.Vector3; r: number; color?: string }> = ({ a, b, r, color = SKIN }) => {
  const dir = b.clone().sub(a);
  const len = dir.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  const mid = a.clone().add(b).multiplyScalar(0.5);
  return (
    <mesh position={mid} quaternion={q}>
      <capsuleGeometry args={[r, Math.max(0.001, len), 6, 12]} />
      <meshStandardMaterial color={color} roughness={0.7} />
    </mesh>
  );
};

/** A friendly cartoon hand: a palm plus finger capsules reaching to tip points. */
const Hand: React.FC<{ tips: [number, number, number][]; thumb: [number, number, number]; palm: [number, number, number]; side: 1 | -1 }> = ({ tips, thumb, palm, side }) => {
  const P = new THREE.Vector3(...palm);
  return (
    <group>
      <mesh position={P} rotation={[-0.35, 0, 0]} scale={[1, 0.55, 0.85]}>
        <sphereGeometry args={[0.42, 24, 18]} />
        <meshStandardMaterial color={SKIN} roughness={0.7} />
      </mesh>
      {/* wrist / sleeve */}
      <Limb a={P.clone().add(new THREE.Vector3(0.05 * side, 0, 0.3))} b={P.clone().add(new THREE.Vector3(0.15 * side, 0.15, 1.3))} r={0.24} color={ORANGE} />
      {tips.map((t, i) => {
        const T = new THREE.Vector3(t[0], t[1] + 0.06, t[2]);
        const off = (i - 1.5) * 0.17 * -side;
        const B = P.clone().add(new THREE.Vector3(off, 0.12, -0.18));
        const K = B.clone().lerp(T, 0.5).add(new THREE.Vector3(0, 0.16, 0));
        const r = i === 0 || i === 3 ? 0.075 : 0.085;
        return (
          <group key={i}>
            <Limb a={B} b={K} r={r} />
            <Limb a={K} b={T} r={r} />
            <mesh position={[T.x, T.y - 0.02, T.z - 0.02]}>
              <sphereGeometry args={[r * 0.75, 10, 8]} />
              <meshStandardMaterial color={SKIN_D} />
            </mesh>
          </group>
        );
      })}
      <Limb a={P.clone().add(new THREE.Vector3(0.2 * -side, -0.02, 0.05))} b={new THREE.Vector3(thumb[0], thumb[1] + 0.07, thumb[2])} r={0.09} />
    </group>
  );
};

const Ripple: React.FC<{ at: [number, number, number]; t: number }> = ({ at, t }) =>
  t < 0 || t > 30 ? null : (
    <mesh position={[at[0], at[1] + 0.02, at[2] + 0.065]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[0.04 + t * 0.012, 0.065 + t * 0.012, 40]} />
      <meshBasicMaterial color={ORANGE} transparent opacity={1 - t / 30} depthWrite={false} />
    </mesh>
  );

const Typewriter: React.FC<{ frame: number; start: number }> = ({ frame, start }) => {
  const t = frame - start;
  const lines = Math.min(6, Math.max(0, (t - 20) / 18));
  return (
    <group position={[0, 0, 0]}>
      <mesh position={[0, 0.35, 0.1]}>
        <boxGeometry args={[3.4, 0.5, 2.2]} />
        <meshStandardMaterial color="#1E2A25" roughness={0.45} metalness={0.2} />
      </mesh>
      <mesh position={[0, 0.95, -0.6]}>
        <boxGeometry args={[3.2, 0.8, 1.0]} />
        <meshStandardMaterial color="#22312A" roughness={0.45} metalness={0.2} />
      </mesh>
      <mesh position={[0, 1.42, -0.58]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.24, 0.24, 3.7, 32]} />
        <meshStandardMaterial color="#111" roughness={0.4} />
      </mesh>
      {[-1.95, 1.95].map((x) => (
        <mesh key={x} position={[x, 1.42, -0.58]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.16, 0.16, 0.2, 24]} />
          <meshStandardMaterial color="#C9A24A" metalness={0.7} roughness={0.3} />
        </mesh>
      ))}
      {/* paper */}
      <group position={[0, 2.25, -0.78]} rotation={[-0.18, 0, 0]}>
        <mesh>
          <planeGeometry args={[2.1, 1.7]} />
          <meshStandardMaterial color="#FFFDF5" side={THREE.DoubleSide} />
        </mesh>
        {Array.from({ length: 6 }, (_, i) => {
          const f = Math.min(1, Math.max(0, lines - i));
          if (f <= 0) return null;
          const w = 1.6 * f * (0.7 + rand(i) * 0.3);
          return (
            <mesh key={i} position={[-0.8 + w / 2, 0.6 - i * 0.2, 0.01]}>
              <planeGeometry args={[w, 0.06]} />
              <meshBasicMaterial color="#2A2A2A" />
            </mesh>
          );
        })}
      </group>
      {/* round keys on stepped rows */}
      {Array.from({ length: 4 }, (_, r) =>
        Array.from({ length: 10 - (r === 3 ? 2 : 0) }, (_, c) => {
          const n = 10 - (r === 3 ? 2 : 0);
          const x = (c - (n - 1) / 2) * 0.3 + r * 0.06;
          const z = 1.05 - r * 0.3;
          const y = 0.68 + r * 0.1;
          const id = r * 10 + c;
          const hit = Math.max(0, Math.sin(((t + rand(id) * 40) * Math.PI) / 9) - 0.85) * 6;
          const press = t > 15 && rand(id + 7) > 0.55 ? hit : 0;
          return (
            <group key={id} position={[x, y - press * 0.05, z]}>
              <mesh position={[0, -0.12, 0]}>
                <cylinderGeometry args={[0.025, 0.025, 0.24, 6]} />
                <meshStandardMaterial color="#888" metalness={0.6} />
              </mesh>
              <mesh>
                <cylinderGeometry args={[0.12, 0.12, 0.05, 24]} />
                <meshStandardMaterial color="#C9A24A" metalness={0.6} roughness={0.3} />
              </mesh>
              <mesh position={[0, 0.03, 0]}>
                <cylinderGeometry args={[0.1, 0.1, 0.02, 24]} />
                <meshStandardMaterial color="#F4EFE3" />
              </mesh>
            </group>
          );
        }),
      )}
      <mesh position={[0, 0.66, 1.4]}>
        <boxGeometry args={[1.8, 0.06, 0.12]} />
        <meshStandardMaterial color="#C9A24A" metalness={0.6} roughness={0.3} />
      </mesh>
      <TextSprite text="1888" position={[-1.25, 2.6, 0.6]} height={0.55} bg={ORANGE} fg="#FFFFFF" opacity={kf(frame, [[start + 10, 0], [start + 22, 1]])} />
      <TextSprite text="Frank McGurrin" position={[0, -0.15, 1.6]} height={0.36} opacity={kf(frame, [[start + 40, 0], [start + 52, 1]])} />
      <TextSprite text="typed without looking!" position={[0, -0.62, 1.6]} height={0.3} bg={ORANGE} fg="#FFFFFF" opacity={kf(frame, [[start + 75, 0], [start + 87, 1]])} />
    </group>
  );
};

const HOME_L = ["A", "S", "D", "F"];
const HOME_R = ["J", "K", "L", ";"];

export const KeyboardScene: React.FC<{ segments: Segment[] }> = ({ segments }) => {
  const frame = useCurrentFrame();
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const [hook, b1, b2, b3, b4, rev, out] = segments.map((x) => x.from);
  const end = out + segments[segments.length - 1].duration;

  const sK = Math.max(window01(frame, -20, b4 + 10), window01(frame, rev - 10, end + 30));
  const sT = window01(frame, b4 - 6, rev + 10);
  const sH = window01(frame, b1 + 4, b4 + 4, 12);

  // hands come down onto the home row
  const drop = kf(frame, [[b1 + 6, 1.2], [b1 + 38, 0]]);
  const leftTips = HOME_L.map((id) => top(id));
  const rightTips = HOME_R.map((id) => top(id));
  // b2: left index taps the F bump
  const tap = frame > b2 + 20 && frame < b3 - 10 ? Math.max(0, Math.sin(((frame - b2 - 20) * Math.PI) / 16)) * 0.18 : 0;
  leftTips[3] = [leftTips[3][0], leftTips[3][1] + tap, leftTips[3][2]];
  // b3: right index reaches J → U → J → M → J → Y → J
  const J = top("J");
  const U = top("U");
  const M = top("M");
  const H = top("H");
  const reach = kf3(frame, [
    [b3 + 8, J], [b3 + 26, U], [b3 + 44, J], [b3 + 62, M], [b3 + 80, J], [b3 + 98, H], [b3 + 116, J],
  ]);
  const hop = frame > b3 + 8 && frame < b3 + 116 ? Math.abs(Math.sin(((frame - b3 - 8) * Math.PI) / 18)) * 0.16 : 0;
  rightTips[0] = [reach[0], reach[1] + hop, reach[2]];
  const lift = (p: [number, number, number]): [number, number, number] => [p[0], p[1] + drop, p[2] + drop * 0.4];

  const near = (a: [number, number, number], id: string) => {
    const t = top(id);
    return Math.hypot(a[0] - t[0], a[2] - t[2]) < 0.12 && a[1] < 0.47 ? 1 : 0;
  };

  const homeGlow = kf(frame, [[b1 + 30, 0], [b1 + 50, 1], [b2 + 10, 1], [b2 + 30, 0]]);
  const glow = (id: string) => {
    if (frame >= b1 && frame < b2 + 40 && (HOME_L.includes(id) || HOME_R.includes(id))) return homeGlow * 0.85;
    if (frame >= b3 && frame < b4 && ["U", "M", "H"].includes(id)) return 0.25 + 0.6 * near(rightTips[0], id);
    if (frame >= rev && frame < out + 10 && id === "np5") return 0.35;
    if (frame >= out && (id === "F" || id === "J" || id === "np5")) return kf(frame, [[out, 0], [out + 15, 0.5]]);
    return 0;
  };
  const press = (id: string) => {
    if (sH > 0.5) {
      if (id === "F" && tap > 0 && tap < 0.03) return 1;
      if (["U", "M", "H"].includes(id)) return near(rightTips[0], id);
    }
    return 0;
  };
  const pulse = 0.65 + 0.35 * Math.sin(frame / 5);
  const bumpGlow =
    frame < b1 + 20 ? kf(frame, [[hook + 30, 0], [hook + 45, 1]]) * pulse :
    frame >= b2 && frame < b3 ? kf(frame, [[b2 + 5, 0], [b2 + 18, 1]]) * pulse :
    frame >= rev - 10 ? kf(frame, [[rev + 10, 0], [rev + 25, 1]]) * pulse : 0;

  const pos = kf3(frame, [
    [hook, [1.1, 9.0, 13.5]],
    [hook + 40, [-0.3, 5.6, 8.0]],
    [b1 - 8, [-0.375, 3.7, 5.4]],
    [b1 + 30, [-0.1, 7.8, 11.4]],
    [b2 - 10, [-0.1, 7.6, 11.0]],
    [b2 + 22, [-1.0, 1.45, 2.15]],
    [b3 - 14, [-1.05, 1.5, 2.2]],
    [b3 + 16, [0.45, 2.9, 4.0]],
    [b4 - 8, [0.4, 2.9, 4.1]],
    [b4 + 20, [0.2, 3.6, 9.4]],
    [rev - 12, [0.0, 3.4, 9.0]],
    [rev + 22, [4.72, 3.4, 3.4]],
    [out - 8, [4.75, 3.0, 2.9]],
    [out + 26, [1.1, 10.0, 11.5]],
    [end, [1.1, 10.4, 12.0]],
  ]);
  const look = kf3(frame, [
    [hook, [1.1, 0, 0.2]],
    [hook + 40, [-0.3, 0.1, 0.1]],
    [b1 - 8, [-0.375, 0.35, 0.0]],
    [b1 + 30, [-0.1, 0.3, 0.6]],
    [b2 + 22, [-1.12, 0.38, 0.0]],
    [b3 - 14, [-1.12, 0.38, 0.0]],
    [b3 + 16, [0.42, 0.3, -0.05]],
    [b4 - 8, [0.42, 0.3, -0.05]],
    [b4 + 20, [0, 1.2, 0.2]],
    [rev - 12, [0, 1.2, 0.2]],
    [rev + 22, [4.72, 0.3, 0.05]],
    [out - 8, [4.75, 0.35, 0.05]],
    [out + 26, [1.1, 0, 0.3]],
    [end, [1.1, 0, 0.3]],
  ]);
  aimCamera(camera, pos, look);

  const F = top("F");
  const N5 = top("np5");

  return (
    <>
      <ambientLight intensity={0.8} />
      <hemisphereLight args={["#FFFFFF", "#D8C8B8", 0.5]} />
      <directionalLight position={[3, 8, 6]} intensity={1.3} />
      <directionalLight position={[-5, 4, -3]} intensity={0.4} />
      <GradientSky top="#FFE7D1" mid="#FFF5EC" bottom="#F1E3D6" />

      <Stage s={sK}>
        <Keyboard glow={glow} press={press} bumpGlow={bumpGlow} />
        <Stage s={sH}>
          <Hand side={-1} tips={leftTips.map(lift)} thumb={lift([-0.45, 0.42, 1.0])} palm={lift([-1.95, 0.85, 0.95])} />
          <Hand side={1} tips={rightTips.map(lift)} thumb={lift([0.05, 0.42, 1.0])} palm={lift([1.05, 0.85, 0.95])} />
        </Stage>
        {frame >= b2 && frame < b3 ? <Ripple at={F} t={(frame - b2 - 22) % 32} /> : null}
        {frame >= rev ? <Ripple at={N5} t={(frame - rev - 30) % 32} /> : null}

        {/* labels */}
        <TextSprite text="F" position={[F[0], 0.85, F[2] + 0.55]} height={0.3} bg={ORANGE} fg="#FFFFFF" opacity={window01(frame, hook + 35, b1 - 6, 8)} />
        <TextSprite text="J" position={[J[0], 0.85, J[2] + 0.55]} height={0.3} bg={ORANGE} fg="#FFFFFF" opacity={window01(frame, hook + 35, b1 - 6, 8)} />
        <TextSprite text="home row" position={[-0.4, 0.35, 2.1]} height={0.42} bg={ORANGE} fg="#FFFFFF" opacity={window01(frame, b1 + 45, b2 - 4, 10)} />
        <TextSprite text="homing bar" position={[F[0], 0.42, F[2] + 0.62]} height={0.12} bg={ORANGE} fg="#FFFFFF" opacity={window01(frame, b2 + 24, b3 - 6, 8)} />
        <TextSprite text="no looking!" position={[F[0], 0.36, F[2] + 0.78]} height={0.1} opacity={window01(frame, b2 + 70, b3 - 6, 8)} />
        <TextSprite text="short reach" position={[0.42, 0.3, 1.25]} height={0.22} bg={ORANGE} fg="#FFFFFF" opacity={window01(frame, b3 + 20, b4 - 4, 8)} />
        <TextSprite text="5 has a bump too!" position={[N5[0], 0.32, N5[2] + 1.0]} height={0.2} bg={ORANGE} fg="#FFFFFF" opacity={window01(frame, rev + 50, out - 4, 8)} />
      </Stage>

      <Stage s={sT}>
        <Typewriter frame={frame} start={b4} />
      </Stage>
    </>
  );
};
