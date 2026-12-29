// 3D scene for "Otto vs Atkinson cycle" (EP.33).
// Two see-through cylinders run in sync: Otto (equal strokes) and Atkinson (first the original short-squeeze /
// long-push version, then the modern "intake valve closes late" version used in hybrids).
// Stages: Otto vs Atkinson → equal strokes → push longer than squeeze → late intake valve (air pushed back) →
// less fuel vs more power → Atkinson's 1887 "Cycle" engine: 4 strokes in one crank turn → finale.
import React from "react";
import { useThree } from "@react-three/fiber";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import type { Segment } from "../timing";
import { aimCamera, ease, GradientSky, INK, kf, kf3, ORANGE, TextSprite, window01 } from "./kit";

const PI = Math.PI;
const OTTO = "#3E8EF7";
const STEEL = "#B9C0CC";
const C_IN = "#7EC8FF";
const C_SQ = "#B39BFF";
const C_EX = "#9AA0AA";
const BRASS = "#C9A24A";

const Stage: React.FC<{ s: number; children: React.ReactNode }> = ({ s, children }) => {
  if (s <= 0.001) return null;
  const k = ease(s);
  return <group scale={[k, k, k]}>{children}</group>;
};

const lin = (f: number, keys: [number, number][]) => {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [fa, va] = keys[i];
    const [fb, vb] = keys[i + 1];
    if (f <= fb) return va + ((vb - va) * (f - fa)) / (fb - fa);
  }
  return keys[keys.length - 1][1];
};

const Rod: React.FC<{ a: [number, number, number]; b: [number, number, number]; w?: number; color?: string }> = ({ a, b, w = 0.12, color = "#7D8696" }) => {
  const A = new THREE.Vector3(...a);
  const B = new THREE.Vector3(...b);
  const d = B.clone().sub(A);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  return (
    <mesh position={A.clone().add(B).multiplyScalar(0.5)} quaternion={q}>
      <boxGeometry args={[w, d.length(), w * 0.7]} />
      <meshStandardMaterial color={color} roughness={0.4} metalness={0.2} />
    </mesh>
  );
};

const TOP_PIN = 2.25;
const HEAD_Y = 2.95;
const A_FULL = 0.55;

/**
 * One cylinder. phi = cycle angle (0..4π = intake, compression, power, exhaust; TDC at multiples of 2π).
 * shortA = stroke half-amplitude for intake+compression (A_FULL = Otto). late = intake stays open into compression.
 */
const Cylinder: React.FC<{ phi: number; shortA: number; late: number; tint: string; frame: number }> = ({ phi, shortA, late, tint, frame }) => {
  const u = ((phi / PI) % 4 + 4) % 4; // stroke units 0..4
  const s = Math.floor(u);
  const frac = u - s;
  const A = s < 2 ? shortA : A_FULL;
  const pinY = TOP_PIN - A * (1 - Math.cos(phi));
  const pistonTop = pinY + 0.35;
  const inWin = 1 + 0.38 * late;
  const inLift = u < inWin ? 0.16 * Math.sin((PI * u) / inWin) : 0;
  const exLift = s === 3 ? 0.16 * Math.sin(PI * frac) : 0;
  const backflow = late > 0.5 && s === 1 && frac < 0.42;

  let gas = C_IN;
  let gasOp = 0.5;
  if (s === 1) {
    gas = backflow ? C_IN : C_SQ;
    gasOp = 0.6;
  } else if (s === 2) {
    gas = "#" + new THREE.Color(ORANGE).lerp(new THREE.Color("#FFC58A"), frac).getHexString();
    gasOp = 0.75 - 0.25 * frac;
  } else if (s === 3) {
    gas = C_EX;
    gasOp = 0.45;
  }
  const spark = s === 2 && frac < 0.18 ? 1 - frac / 0.18 : 0;
  const gasH = Math.max(0.02, HEAD_Y - pistonTop);
  const rodX = 0.3 * Math.sin(phi);

  return (
    <group>
      {/* crankcase */}
      <mesh position={[0, 0.45, 0]}>
        <boxGeometry args={[1.5, 1.0, 1.2]} />
        <meshStandardMaterial color="#5E6676" roughness={0.6} />
      </mesh>
      {/* gas column */}
      <mesh position={[0, pistonTop + gasH / 2, 0]}>
        <cylinderGeometry args={[0.5, 0.5, gasH, 28]} />
        <meshBasicMaterial color={gas} transparent opacity={gasOp} depthWrite={false} />
      </mesh>
      {/* piston + rod */}
      <group position={[0, pinY + 0.1, 0]}>
        <mesh>
          <cylinderGeometry args={[0.52, 0.52, 0.5, 28]} />
          <meshStandardMaterial color="#9AA3B5" roughness={0.35} metalness={0.2} />
        </mesh>
        {[0.15, 0.03].map((y) => (
          <mesh key={y} position={[0, y, 0]}>
            <torusGeometry args={[0.522, 0.018, 6, 28]} />
            <meshStandardMaterial color="#3C424D" />
          </mesh>
        ))}
      </group>
      <Rod a={[0, pinY, 0]} b={[rodX, 0.75, 0]} />
      {/* glass liner */}
      <mesh position={[0, 1.975, 0]}>
        <cylinderGeometry args={[0.56, 0.56, 1.95, 32, 1, true]} />
        <meshStandardMaterial color="#DDE6F0" transparent opacity={0.22} roughness={0.1} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      {[1.0, 2.95].map((y) => (
        <mesh key={y} position={[0, y, 0]} rotation={[PI / 2, 0, 0]}>
          <torusGeometry args={[0.57, 0.03, 8, 32]} />
          <meshStandardMaterial color={tint} roughness={0.4} />
        </mesh>
      ))}
      {/* head */}
      <mesh position={[0, 3.12, 0]}>
        <boxGeometry args={[1.35, 0.34, 1.25]} />
        <meshStandardMaterial color={STEEL} roughness={0.45} />
      </mesh>
      {/* valves */}
      {[
        [-0.24, inLift, C_IN],
        [0.24, exLift, C_EX],
      ].map(([x, lift, c]) => (
        <group key={x as number} position={[x as number, 2.93 - (lift as number), 0]}>
          <mesh>
            <cylinderGeometry args={[0.15, 0.17, 0.04, 20]} />
            <meshStandardMaterial color={c as string} roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.35, 0]}>
            <cylinderGeometry args={[0.025, 0.025, 0.7, 8]} />
            <meshStandardMaterial color="#5E6676" />
          </mesh>
        </group>
      ))}
      {/* ports */}
      <mesh position={[-0.62, 3.32, 0]} rotation={[0, 0, 0.6]}>
        <cylinderGeometry args={[0.14, 0.14, 0.6, 16]} />
        <meshStandardMaterial color={C_IN} roughness={0.5} />
      </mesh>
      <mesh position={[0.62, 3.32, 0]} rotation={[0, 0, -0.6]}>
        <cylinderGeometry args={[0.14, 0.14, 0.6, 16]} />
        <meshStandardMaterial color={C_EX} roughness={0.5} />
      </mesh>
      {/* spark plug */}
      <mesh position={[0, 3.4, 0]}>
        <cylinderGeometry args={[0.07, 0.07, 0.3, 12]} />
        <meshStandardMaterial color="#F4F1EA" roughness={0.4} />
      </mesh>
      {spark > 0.02 ? (
        <mesh position={[0, 2.85, 0]}>
          <sphereGeometry args={[0.15 + 0.2 * spark, 14, 12]} />
          <meshBasicMaterial color="#FFF2A8" transparent opacity={spark} depthWrite={false} />
        </mesh>
      ) : null}
      {/* air pushed back out of the late-closing intake */}
      {backflow
        ? Array.from({ length: 7 }, (_, i) => {
            const t = (frame * 0.07 + i / 7) % 1;
            return (
              <mesh key={i} position={[-0.2 - t * 0.85, 2.7 + t * 1.15, 0.7]}>
                <sphereGeometry args={[0.1, 12, 10]} />
                <meshBasicMaterial color="#1F6FD1" transparent opacity={1 - t * 0.5} />
              </mesh>
            );
          })
        : null}
    </group>
  );
};

/** Two side-by-side stroke-length bars (squeeze vs push). */
const Bars: React.FC<{ squeeze: number; push: number; s: number }> = ({ squeeze, push, s }) => {
  if (s <= 0.01) return null;
  const k = ease(s);
  return (
    <group>
      {[
        [-0.13, squeeze, C_SQ],
        [0.13, push, ORANGE],
      ].map(([x, h, c]) => (
        <mesh key={x as number} position={[x as number, 1.0 + ((h as number) * k) / 2, 0]}>
          <boxGeometry args={[0.18, Math.max(0.01, (h as number) * k), 0.18]} />
          <meshStandardMaterial color={c as string} roughness={0.5} />
        </mesh>
      ))}
    </group>
  );
};

/** Atkinson's 1887 "Cycle" engine, stylised: horizontal cylinder, over-centre arm, flywheel. */
const CycleEngine: React.FC<{ theta: number }> = ({ theta }) => {
  // four strokes per crank turn, alternating short (intake/squeeze) and long (push/exhaust)
  const q = theta / (PI / 2);
  const stroke = Math.floor(((q % 4) + 4) % 4);
  const amp = stroke < 2 ? 0.45 : 0.8;
  const disp = amp * (1 - Math.cos(2 * theta)) * 0.5;
  const jx = -0.35 + disp;
  const J: [number, number, number] = [jx, 2.0, 0.25];
  const pin: [number, number, number] = [1.35 + 0.55 * Math.cos(theta), 1.55 + 0.55 * Math.sin(theta), 0.3];
  const pivot: [number, number, number] = [0.45, 0.35, 0.3];
  const elbow: [number, number, number] = [0.45 + 0.9 * Math.cos(1.25 + 0.25 * Math.sin(2 * theta)), 0.35 + 0.9 * Math.sin(1.25 + 0.25 * Math.sin(2 * theta)), 0.3];
  return (
    <group>
      <mesh position={[0, -0.05, 0]}>
        <boxGeometry args={[5.2, 0.2, 1.8]} />
        <meshStandardMaterial color="#4A3A2E" roughness={0.7} />
      </mesh>
      {/* cylinder */}
      <group position={[-1.45, 2.0, 0]} rotation={[0, 0, PI / 2]}>
        <mesh>
          <cylinderGeometry args={[0.5, 0.5, 1.7, 28]} />
          <meshStandardMaterial color="#2F5A45" roughness={0.45} />
        </mesh>
        {[-0.7, 0, 0.7].map((y) => (
          <mesh key={y} position={[0, y, 0]}>
            <torusGeometry args={[0.51, 0.04, 8, 28]} />
            <meshStandardMaterial color={BRASS} roughness={0.3} metalness={0.5} />
          </mesh>
        ))}
      </group>
      <mesh position={[-1.45, 1.0, 0]}>
        <boxGeometry args={[1.5, 1.8, 0.9]} />
        <meshStandardMaterial color="#2F5A45" roughness={0.5} />
      </mesh>
      {/* piston rod and joint */}
      <Rod a={[-0.6, 2.0, 0.25]} b={J} w={0.1} color={BRASS} />
      <mesh position={J}>
        <sphereGeometry args={[0.1, 12, 10]} />
        <meshStandardMaterial color={BRASS} metalness={0.5} roughness={0.3} />
      </mesh>
      {/* over-centre arm + links */}
      <Rod a={pivot} b={elbow} w={0.12} color="#6E7787" />
      <Rod a={elbow} b={J} w={0.1} color="#8D96A8" />
      <Rod a={elbow} b={pin} w={0.1} color="#8D96A8" />
      <mesh position={pivot}>
        <sphereGeometry args={[0.12, 12, 10]} />
        <meshStandardMaterial color="#3C424D" />
      </mesh>
      {/* flywheel */}
      <group position={[1.35, 1.55, 0]} rotation={[0, 0, theta]}>
        <mesh>
          <torusGeometry args={[1.05, 0.1, 10, 40]} />
          <meshStandardMaterial color="#2F5A45" roughness={0.45} />
        </mesh>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <mesh key={i} rotation={[0, 0, (i * PI) / 3]} position={[0, 0, 0]}>
            <boxGeometry args={[2.05, 0.08, 0.06]} />
            <meshStandardMaterial color="#2F5A45" roughness={0.45} />
          </mesh>
        ))}
        <mesh>
          <cylinderGeometry args={[0.18, 0.18, 0.3, 16]} />
          <meshStandardMaterial color={BRASS} metalness={0.5} roughness={0.3} />
        </mesh>
        <mesh position={[0.55, 0, 0.25]} rotation={[PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.08, 0.08, 0.2, 12]} />
          <meshStandardMaterial color="#FF3B3B" />
        </mesh>
      </group>
      <mesh position={[1.35, 0.6, 0]}>
        <boxGeometry args={[0.3, 1.2, 0.6]} />
        <meshStandardMaterial color="#3B2E25" roughness={0.6} />
      </mesh>
    </group>
  );
};

export const AtkinsonScene: React.FC<{ segments: Segment[] }> = ({ segments }) => {
  const frame = useCurrentFrame();
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const [hook, b1, b2, b3, b4, rev, out] = segments.map((x) => x.from);
  const end = out + segments[segments.length - 1].duration;

  const sEng = Math.max(window01(frame, -20, rev + 10), window01(frame, out - 14, end + 30));
  const sRev = window01(frame, rev - 6, out + 10);

  // engine cycle angle: brisk, slowed down while the late intake valve is shown
  const fast = (4 * PI) / 54;
  const slow = (4 * PI) / 150;
  const k1 = b3 - 10;
  const k2 = b4 + 10;
  const p1 = k1 * fast;
  const p2 = p1 + (k2 - k1) * slow;
  const phi = lin(frame, [[0, 0], [k1, p1], [k2, p2], [end, p2 + (end - k2) * fast]]);

  // Atkinson: original short squeeze until beat 3, then the modern late-valve version
  const shortA = kf(frame, [[b3 - 12, 0.3], [b3 + 8, A_FULL]]);
  const late = kf(frame, [[b3 - 12, 0], [b3 + 8, 1]]);

  // reveal: one slow turn of the Cycle engine
  const theta = kf(frame, [[rev + 30, 0], [rev + 230, 2 * PI]]);
  const strokeN = Math.min(4, Math.floor(theta / (PI / 2) + 1e-6) + (theta > 0.01 ? 1 : 0));
  const strokeNames = ["intake", "squeeze", "bang!", "out"];

  const pos = kf3(frame, [
    [hook, [0.8, 2.8, 15.5]],
    [b1 - 10, [0.4, 2.8, 15.0]],
    [b1 + 24, [-0.8, 2.6, 14.0]],
    [b2 - 12, [-0.8, 2.6, 14.0]],
    [b2 + 22, [0.8, 2.6, 14.0]],
    [b3 - 12, [0.8, 2.6, 14.0]],
    [b3 + 24, [1.6, 3.0, 10.8]],
    [b4 - 12, [1.6, 3.0, 10.8]],
    [b4 + 22, [0.0, 2.8, 15.0]],
    [rev - 10, [0.0, 2.8, 15.0]],
    [rev + 24, [0.5, 2.8, 16.2]],
    [out - 6, [0.2, 2.8, 16.2]],
    [out + 24, [0.8, 2.8, 15.5]],
    [end, [0.5, 2.8, 16.0]],
  ]);
  const look = kf3(frame, [
    [hook, [0, 2.35, 0]],
    [b1 - 10, [0, 2.35, 0]],
    [b1 + 24, [-0.8, 1.95, 0]],
    [b2 - 12, [-0.8, 1.95, 0]],
    [b2 + 22, [0.8, 1.95, 0]],
    [b3 - 12, [0.8, 1.95, 0]],
    [b3 + 24, [1.3, 2.2, 0]],
    [b4 - 12, [1.3, 2.2, 0]],
    [b4 + 22, [0, 2.35, 0]],
    [rev - 10, [0, 2.35, 0]],
    [rev + 24, [0, 2.0, 0]],
    [out - 6, [0, 2.0, 0]],
    [out + 24, [0, 2.35, 0]],
    [end, [0, 2.35, 0]],
  ]);
  aimCamera(camera, pos, look);

  const tag = (from: number, to: number, len = 10) => window01(frame, from, to, len);

  return (
    <>
      <ambientLight intensity={0.8} />
      <hemisphereLight args={["#FFFFFF", "#CFC4B8", 0.5]} />
      <directionalLight position={[4, 6, 8]} intensity={1.3} />
      <directionalLight position={[-5, 3, -4]} intensity={0.45} />
      <GradientSky top="#E6F0FF" mid="#F6F9FF" bottom="#E3E8F0" />

      <Stage s={sEng}>
        <mesh position={[0, -0.06, 0]}>
          <boxGeometry args={[6.5, 0.1, 2.6]} />
          <meshStandardMaterial color="#D9DDE4" roughness={0.9} />
        </mesh>
        <group position={[-1.3, 0, 0]}>
          <Cylinder phi={phi} shortA={A_FULL} late={0} tint={OTTO} frame={frame} />
          <group position={[-0.92, 0, 0.2]}>
            <Bars squeeze={1.1} push={1.1} s={window01(frame, b1 + 30, b3 - 4, 14)} />
          </group>
        </group>
        <group position={[1.3, 0, 0]}>
          <Cylinder phi={phi} shortA={shortA} late={late} tint={ORANGE} frame={frame} />
          <group position={[0.92, 0, 0.2]}>
            <Bars squeeze={0.6} push={1.1} s={window01(frame, b2 + 26, b3 - 4, 14)} />
          </group>
        </group>

        {/* names */}
        <TextSprite text="Otto" position={[-1.3, -0.45, 1.2]} height={0.42} bg={OTTO} fg="#FFFFFF" opacity={1} />
        <TextSprite text="Atkinson" position={[1.3, -0.45, 1.2]} height={0.42} bg={ORANGE} fg="#FFFFFF" opacity={1} />
        <TextSprite text="VS" position={[0, 1.9, 1.2]} height={0.5} bg={INK} fg="#FFFFFF" opacity={tag(hook + 20, b1 - 4)} />
        {/* beat tags */}
        <TextSprite text="squeeze = push" position={[-1.3, -1.0, 1.2]} height={0.34} opacity={tag(b1 + 40, b2 - 4)} />
        <TextSprite text="push > squeeze" position={[1.3, -1.0, 1.2]} height={0.34} bg={ORANGE} fg="#FFFFFF" opacity={tag(b2 + 40, b3 - 4)} />
        <TextSprite text="valve open late" position={[1.3, 1.05, 1.0]} height={0.26} bg={C_IN} fg={INK} opacity={tag(b3 + 30, b4 - 4)} />
        <TextSprite text="some air pushed back" position={[1.3, 0.6, 1.0]} height={0.22} opacity={tag(b3 + 70, b4 - 4)} />
        <TextSprite text="more power" position={[-1.3, -1.0, 1.2]} height={0.34} opacity={tag(b4 + 30, rev - 2)} />
        <TextSprite text="less fuel" position={[1.3, -1.0, 1.2]} height={0.34} bg={ORANGE} fg="#FFFFFF" opacity={tag(b4 + 30, rev - 2)} />
        <TextSprite text="+ e-motor helps" position={[1.3, -1.5, 1.2]} height={0.28} bg="#3DDC84" fg={INK} opacity={tag(b4 + 80, rev - 2)} />
      </Stage>

      <Stage s={sRev}>
        <group position={[0, 0.2, 0]}>
          <CycleEngine theta={theta} />
        </group>
        <TextSprite text="1887" position={[-1.6, 3.35, 0.6]} height={0.42} bg={INK} fg="#FFFFFF" opacity={tag(rev + 14, out - 2)} />
        <TextSprite
          text={strokeN > 0 ? `stroke ${strokeN}: ${strokeNames[strokeN - 1]}` : "watch one turn"}
          position={[0, -0.55, 1.4]}
          height={0.38}
          opacity={tag(rev + 24, out - 2)}
        />
        <TextSprite text="4 strokes = 1 turn!" position={[0, -1.15, 1.4]} height={0.4} bg={ORANGE} fg="#FFFFFF" opacity={tag(rev + 230, out - 2)} />
      </Stage>
    </>
  );
};
