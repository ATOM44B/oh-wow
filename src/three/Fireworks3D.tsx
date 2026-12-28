// 3D scene for "why do fireworks have different colours?" (EP.30).
// Stages: city fireworks → mortar + lift charge → shell cut-away, fuse → burst flings stars →
// strontium red / barium green / copper blue → blue is hardest (too hot washes to white).
import React from "react";
import { useThree } from "@react-three/fiber";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import type { Segment } from "../timing";
import { aimCamera, ease, GradientSky, INK, kf, kf3, ORANGE, rand, TextSprite, window01 } from "./kit";

const RED = "#FF3B3B";
const GREEN = "#3DFF7A";
const BLUE = "#3B7BFF";
const GOLD = "#FFD24A";
const PAPER = "#C8A27A";

const Stage: React.FC<{ s: number; children: React.ReactNode }> = ({ s, children }) => {
  if (s <= 0.001) return null;
  const k = ease(s);
  return <group scale={[k, k, k]}>{children}</group>;
};

/** Evenly spread unit directions (Fibonacci sphere). */
const DIRS = (() => {
  const n = 70;
  const out: THREE.Vector3[] = [];
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const a = i * 2.39996;
    out.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
  }
  return out;
})();

/** One firework burst: t = frames since it burst. */
const Burst: React.FC<{ t: number; color: string; radius?: number; count?: number; life?: number; white?: number }> = ({ t, color, radius = 1.6, count = 70, life = 70, white = 0 }) => {
  if (t < 0 || t > life) return null;
  const grow = 1 - Math.exp(-t / 7);
  const fade = t > life * 0.6 ? 1 - (t - life * 0.6) / (life * 0.4) : 1;
  const drop = 0.004 * t + 0.00025 * Math.min(t, 60) * Math.min(t, 60);
  const col = new THREE.Color(color).lerp(new THREE.Color("#FFFFFF"), white);
  const flash = t < 6 ? 1 - t / 6 : 0;
  return (
    <group>
      {flash > 0 ? (
        <mesh>
          <sphereGeometry args={[0.5 + flash * 0.4, 16, 12]} />
          <meshBasicMaterial color="#FFFFFF" transparent opacity={flash * 0.8} depthWrite={false} />
        </mesh>
      ) : null}
      {DIRS.slice(0, count).map((d, i) => {
        const r = radius * grow * (0.85 + rand(i) * 0.3);
        const p = d.clone().multiplyScalar(r);
        p.y -= drop;
        const tw = 0.75 + 0.25 * Math.sin(t * 0.9 + i);
        return (
          <group key={i} position={p}>
            <mesh>
              <sphereGeometry args={[0.045, 8, 6]} />
              <meshBasicMaterial color={col} transparent opacity={fade * tw} />
            </mesh>
            <mesh>
              <sphereGeometry args={[0.11, 8, 6]} />
              <meshBasicMaterial color={col} transparent opacity={fade * 0.25 * tw} depthWrite={false} />
            </mesh>
            {/* short trail toward the centre */}
            {[0.12, 0.24].map((k, j) => (
              <mesh key={j} position={d.clone().multiplyScalar(-k * grow)}>
                <sphereGeometry args={[0.03 - j * 0.008, 6, 4]} />
                <meshBasicMaterial color={col} transparent opacity={fade * (0.6 - j * 0.25)} depthWrite={false} />
              </mesh>
            ))}
          </group>
        );
      })}
    </group>
  );
};

const Skyline: React.FC = () => (
  <group>
    {Array.from({ length: 11 }, (_, i) => {
      const w = 0.6 + rand(i) * 0.5;
      const h = 0.8 + rand(i + 20) * 2.0;
      const x = -4 + i * 0.8;
      return (
        <group key={i} position={[x, h / 2, -1 - rand(i + 5) * 0.8]}>
          <mesh>
            <boxGeometry args={[w, h, 0.5]} />
            <meshStandardMaterial color="#141836" roughness={0.9} />
          </mesh>
          {Array.from({ length: Math.floor(h * 3) }, (_, k) =>
            rand(i * 31 + k) > 0.45 ? (
              <mesh key={k} position={[((k % 2) - 0.5) * w * 0.45, -h / 2 + 0.25 + Math.floor(k / 2) * 0.32, 0.26]}>
                <planeGeometry args={[0.1, 0.12]} />
                <meshBasicMaterial color="#FFD98A" />
              </mesh>
            ) : null,
          )}
        </group>
      );
    })}
    <mesh position={[0, -0.02, 0]}>
      <boxGeometry args={[12, 0.04, 5]} />
      <meshStandardMaterial color="#0B0E22" roughness={1} />
    </mesh>
  </group>
);

const Stars: React.FC<{ frame: number }> = ({ frame }) => (
  <group>
    {Array.from({ length: 60 }, (_, i) => (
      <mesh key={i} position={[(rand(i) - 0.5) * 16, 2 + rand(i + 9) * 8, -6 - rand(i + 4) * 3]}>
        <sphereGeometry args={[0.025, 6, 4]} />
        <meshBasicMaterial color="#FFFFFF" transparent opacity={0.4 + 0.4 * Math.sin(frame / 12 + i)} />
      </mesh>
    ))}
  </group>
);

const HookStage: React.FC<{ frame: number; start: number }> = ({ frame, start }) => {
  const bursts: [number, number, number, string, number][] = [
    [-1.6, 3.6, 0, RED, 8],
    [1.5, 4.2, -0.5, GREEN, 30],
    [0.1, 3.0, 0.3, BLUE, 52],
    [-0.9, 4.6, -0.6, GOLD, 74],
    [1.7, 3.2, 0.2, "#C46BFF", 92],
  ];
  return (
    <group>
      <Skyline />
      {bursts.map(([x, y, z, c, t0], i) => {
        const t = (frame - start - t0 + 1000) % 120;
        return (
          <group key={i} position={[x, y, z]}>
            <Burst t={t} color={c} radius={1.1} count={55} />
          </group>
        );
      })}
    </group>
  );
};

/** The shell: paper sphere-cylinder; cut = show the inside. */
const Shell: React.FC<{ cut?: boolean; fuse?: number; frame: number; glow?: number }> = ({ cut, fuse = 0, frame, glow = 0 }) => {
  const R = 0.9;
  const starPos = DIRS.filter((_, i) => i % 2 === 0).slice(0, 28).map((d) => d.clone().multiplyScalar(R * 0.72));
  // fuse runs from the top of the shell to the centre
  const fuseTop = new THREE.Vector3(0, R + 0.25, 0);
  const spark = fuseTop.clone().lerp(new THREE.Vector3(0, 0.25, 0), fuse);
  return (
    <group>
      {cut ? (
        <>
          {/* back half of the casing */}
          <mesh>
            <sphereGeometry args={[R, 32, 24, Math.PI, Math.PI]} />
            <meshStandardMaterial color={PAPER} roughness={0.9} side={THREE.DoubleSide} />
          </mesh>
          {/* cut face ring */}
          <mesh rotation={[0, 0, 0]}>
            <ringGeometry args={[R - 0.06, R, 48]} />
            <meshStandardMaterial color="#8E6A45" side={THREE.DoubleSide} />
          </mesh>
          {/* stars (pellets) */}
          {starPos.map((p, i) =>
            p.z < 0.05 ? (
              <mesh key={i} position={p}>
                <sphereGeometry args={[0.1, 12, 10]} />
                <meshStandardMaterial color={["#B04848", "#4A9A62", "#4C6FB8"][i % 3]} roughness={0.6} />
              </mesh>
            ) : null,
          )}
          {/* burst charge (black powder) */}
          <mesh>
            <sphereGeometry args={[0.32, 20, 16]} />
            <meshStandardMaterial color="#1E1E22" roughness={0.9} emissive={ORANGE} emissiveIntensity={glow} />
          </mesh>
          {Array.from({ length: 30 }, (_, i) => {
            const d = DIRS[(i * 7) % DIRS.length];
            return (
              <mesh key={i} position={d.clone().multiplyScalar(0.33)}>
                <sphereGeometry args={[0.035, 6, 4]} />
                <meshStandardMaterial color="#2A2A30" />
              </mesh>
            );
          })}
          {/* fuse */}
          <mesh position={[0, R * 0.62, 0]}>
            <cylinderGeometry args={[0.04, 0.04, R * 0.85 + 0.25, 8]} />
            <meshStandardMaterial color="#6B4A2A" />
          </mesh>
          {fuse > 0 && fuse < 1 ? (
            <group position={spark}>
              <mesh>
                <sphereGeometry args={[0.09 + 0.03 * Math.sin(frame), 10, 8]} />
                <meshBasicMaterial color={GOLD} />
              </mesh>
              {Array.from({ length: 6 }, (_, i) => (
                <mesh key={i} position={[Math.cos(i + frame) * 0.15, Math.sin(i * 2 + frame) * 0.15, 0.1]}>
                  <sphereGeometry args={[0.025, 6, 4]} />
                  <meshBasicMaterial color={ORANGE} />
                </mesh>
              ))}
            </group>
          ) : null}
        </>
      ) : (
        <>
          <mesh>
            <sphereGeometry args={[R, 32, 24]} />
            <meshStandardMaterial color={PAPER} roughness={0.9} />
          </mesh>
          {[-0.4, 0, 0.4].map((y) => (
            <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[Math.sqrt(R * R - y * y) + 0.005, 0.015, 6, 40]} />
              <meshStandardMaterial color="#F4ECDD" />
            </mesh>
          ))}
        </>
      )}
    </group>
  );
};

const LaunchStage: React.FC<{ frame: number; start: number }> = ({ frame, start }) => {
  const ignite = kf(frame, [[start + 40, 0], [start + 50, 1]]);
  const fly = kf(frame, [[start + 52, 0], [start + 120, 1]]);
  const y = 0.6 + fly * fly * 6.5;
  const tag = window01(frame, start + 20, start + 100, 10);
  return (
    <group>
      <mesh position={[0, -0.02, 0]}>
        <boxGeometry args={[8, 0.04, 4]} />
        <meshStandardMaterial color="#0B0E22" roughness={1} />
      </mesh>
      {/* mortar tube (cut open at the front) */}
      <mesh position={[0, 1.0, 0]}>
        <cylinderGeometry args={[0.55, 0.55, 2.0, 32, 1, true, Math.PI * 0.15, Math.PI * 1.7]} />
        <meshStandardMaterial color="#4A4F5C" metalness={0.4} roughness={0.5} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.03, 0]}>
        <cylinderGeometry args={[0.6, 0.6, 0.06, 32]} />
        <meshStandardMaterial color="#3A3E48" />
      </mesh>
      {/* lift charge */}
      {fly < 0.05 ? (
        <group position={[0, 0.2, 0]}>
          {Array.from({ length: 40 }, (_, i) => (
            <mesh key={i} position={[(rand(i) - 0.5) * 0.7, rand(i + 3) * 0.2, (rand(i + 7) - 0.5) * 0.7]}>
              <sphereGeometry args={[0.05, 6, 4]} />
              <meshStandardMaterial color="#1E1E22" emissive={ORANGE} emissiveIntensity={ignite * 1.5} />
            </mesh>
          ))}
        </group>
      ) : null}
      {/* shell */}
      <group position={[0, y, 0]} scale={0.5}>
        <Shell frame={frame} />
      </group>
      {/* flame + smoke trail */}
      {ignite > 0.01 ? (
        <>
          <mesh position={[0, 2.2 + fly * 0.5, 0]}>
            <coneGeometry args={[0.45, 0.9, 16]} />
            <meshBasicMaterial color={ORANGE} transparent opacity={ignite * (1 - fly) * 0.9} depthWrite={false} />
          </mesh>
          {Array.from({ length: 10 }, (_, i) => {
            const k = i / 10;
            if (fly < k) return null;
            return (
              <mesh key={i} position={[(rand(i) - 0.5) * 0.15, 0.6 + k * k * 6.5, 0]}>
                <sphereGeometry args={[0.18 + k * 0.1, 10, 8]} />
                <meshBasicMaterial color="#9AA0B5" transparent opacity={0.35 * (1 - (fly - k))} depthWrite={false} />
              </mesh>
            );
          })}
        </>
      ) : null}
      <TextSprite text="lift charge" position={[1.6, 0.4, 0.5]} height={0.32} bg={ORANGE} fg="#FFFFFF" opacity={tag} />
      <TextSprite text="mortar tube" position={[-1.6, 1.4, 0.5]} height={0.28} bg="#FFFFFF" opacity={tag} />
    </group>
  );
};

const FuseStage: React.FC<{ frame: number; start: number; end: number }> = ({ frame, start, end }) => {
  const fuse = kf(frame, [[start + 25, 0], [end - 30, 1]]);
  const glow = kf(frame, [[end - 30, 0], [end - 10, 2]]);
  const tagA = window01(frame, start + 15, end, 10);
  const tagB = kf(frame, [[start + 60, 0], [start + 72, 1]]);
  return (
    <group position={[0, 3.2, 0]} rotation={[0, -0.35, 0]}>
      <Shell cut fuse={fuse} frame={frame} glow={glow} />
      <TextSprite text="time-delay fuse" position={[1.0, 0.25, 1.0]} height={0.26} bg={GOLD} fg={INK} opacity={tagA} />
      <TextSprite text="burst charge" position={[0, -1.25, 0.6]} height={0.28} bg="#FFFFFF" opacity={tagB} />
    </group>
  );
};

const StarsStage: React.FC<{ frame: number; start: number }> = ({ frame, start }) => {
  const t = frame - start;
  const grow = 1 - Math.exp(-Math.max(0, t - 4) / 10);
  const lit = kf(frame, [[start + 20, 0], [start + 40, 1]]);
  const tag = kf(frame, [[start + 30, 0], [start + 44, 1]]);
  const cols = [RED, GREEN, BLUE];
  return (
    <group position={[0, 3.2, 0]}>
      {t < 8 ? (
        <mesh>
          <sphereGeometry args={[0.6 + t * 0.15, 16, 12]} />
          <meshBasicMaterial color="#FFFFFF" transparent opacity={1 - t / 8} depthWrite={false} />
        </mesh>
      ) : null}
      {DIRS.slice(0, 36).map((d, i) => {
        const p = d.clone().multiplyScalar(0.4 + grow * 1.5);
        const c = new THREE.Color("#5A5560").lerp(new THREE.Color(cols[i % 3]), lit);
        return (
          <group key={i} position={p}>
            <mesh>
              <sphereGeometry args={[0.09, 12, 10]} />
              <meshStandardMaterial color={c} emissive={c} emissiveIntensity={lit * 1.2} roughness={0.5} />
            </mesh>
            {lit > 0.05 ? (
              <mesh>
                <sphereGeometry args={[0.18, 10, 8]} />
                <meshBasicMaterial color={c} transparent opacity={lit * 0.25} depthWrite={false} />
              </mesh>
            ) : null}
          </group>
        );
      })}
      <TextSprite text="stars = metal salts" position={[0, -2.4, 0.8]} height={0.34} bg="#FFFFFF" opacity={tag} />
    </group>
  );
};

const ColoursStage: React.FC<{ frame: number; start: number }> = ({ frame, start }) => {
  const items: [number, string, string, number][] = [
    [-1.55, RED, "Sr = red", 10],
    [0, GREEN, "Ba = green", 45],
    [1.45, BLUE, "Cu = blue", 80],
  ];
  return (
    <group>
      <Skyline />
      {items.map(([x, c, label, t0]) => {
        const t = frame - start - t0;
        const tag = kf(frame, [[start + t0 + 6, 0], [start + t0 + 18, 1]]);
        return (
          <group key={label}>
            <group position={[x, 3.6, 0.4]}>
              <Burst t={t} color={c} radius={0.85} count={60} life={200} />
            </group>
            <TextSprite text={label} position={[x, 2.25, 1.0]} height={0.3} bg={c} fg={c === GREEN ? INK : "#FFFFFF"} opacity={tag} />
          </group>
        );
      })}
    </group>
  );
};

const BlueStage: React.FC<{ frame: number; start: number }> = ({ frame, start }) => {
  const t = frame - start;
  const heat = kf(frame, [[start + 70, 0], [start + 140, 1]]);
  const tagA = kf(frame, [[start + 20, 0], [start + 34, 1]]);
  const tagB = kf(frame, [[start + 135, 0], [start + 148, 1]]);
  // blue burst that re-fires, washing to white as heat rises
  const bt = ((t - 5) % 110 + 110) % 110;
  return (
    <group>
      <Skyline />
      <group position={[0.4, 3.6, 0.3]}>
        <Burst t={bt} color={BLUE} radius={1.4} count={70} life={105} white={heat} />
      </group>
      {/* thermometer */}
      <group position={[-2.1, 1.4, 0.8]} scale={0.75}>
        <mesh position={[0, 1.4, 0]}>
          <capsuleGeometry args={[0.18, 2.4, 8, 16]} />
          <meshStandardMaterial color="#FFFFFF" transparent opacity={0.45} roughness={0.1} />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.32, 20, 16]} />
          <meshBasicMaterial color="#FF5A3C" />
        </mesh>
        <mesh position={[0, 0.25 + 1.1 * heat, 0]}>
          <cylinderGeometry args={[0.09, 0.09, 0.5 + 2.2 * heat, 12]} />
          <meshBasicMaterial color="#FF5A3C" />
        </mesh>
        <TextSprite text="too hot!" position={[0, 3.25, 0.2]} height={0.4} bg="#FF5A3C" fg="#FFFFFF" opacity={tagB} />
      </group>
      <TextSprite text="blue = hardest" position={[0.4, 1.6, 1.2]} height={0.38} bg={BLUE} fg="#FFFFFF" opacity={tagA * (1 - tagB)} />
      <TextSprite text="blue fades to white" position={[0.4, 1.6, 1.2]} height={0.34} bg="#FFFFFF" opacity={tagB} />
    </group>
  );
};

export const FireworksScene: React.FC<{ segments: Segment[] }> = ({ segments }) => {
  const frame = useCurrentFrame();
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const [hook, b1, b2, b3, b4, rev, out] = segments.map((x) => x.from);
  const end = out + segments[segments.length - 1].duration;

  const sA = Math.max(window01(frame, -20, b1 + 12), window01(frame, out - 14, end + 30));
  const sB = window01(frame, b1 - 6, b2 + 10);
  const sC = window01(frame, b2 - 6, b3 + 4);
  const sD = window01(frame, b3 - 2, b4 + 10);
  const sE = window01(frame, b4 - 6, rev + 10);
  const sF = window01(frame, rev - 6, out + 10);

  const pos = kf3(frame, [
    [hook, [0.5, 2.0, 14.0]],
    [b1 - 14, [0.3, 2.2, 13.5]],
    [b1 + 24, [2.5, 2.4, 13.0]],
    [b1 + 70, [1.5, 2.8, 13.5]],
    [b2 - 20, [0.5, 5.5, 14.0]],
    [b2 + 22, [1.2, 3.6, 10.0]],
    [b3 - 10, [0.4, 3.4, 9.5]],
    [b3 + 22, [0.5, 3.4, 12.0]],
    [b4 - 14, [0, 3.2, 11.5]],
    [b4 + 22, [-0.1, 2.4, 14.5]],
    [rev - 14, [0, 2.4, 13.0]],
    [rev + 24, [0.6, 2.4, 12.5]],
    [out - 6, [0, 2.4, 12.0]],
    [out + 24, [0.5, 2.0, 14.0]],
    [end, [0.2, 2.0, 14.5]],
  ]);
  const look = kf3(frame, [
    [hook, [0, 3.0, 0]],
    [b1 - 14, [0, 3.0, 0]],
    [b1 + 24, [0, 2.4, 0]],
    [b1 + 70, [0, 3.0, 0]],
    [b2 - 20, [0, 5.0, 0]],
    [b2 + 22, [0, 3.5, 0]],
    [b3 - 10, [0, 3.5, 0]],
    [b3 + 22, [0, 3.4, 0]],
    [b4 + 22, [0, 3.0, 0]],
    [rev + 24, [0, 3.0, 0]],
    [end, [0, 3.0, 0]],
  ]);
  aimCamera(camera, pos, look);

  return (
    <>
      <ambientLight intensity={0.55} />
      <hemisphereLight args={["#AFC0FF", "#202544", 0.5]} />
      <directionalLight position={[4, 6, 8]} intensity={1.0} />
      <GradientSky top="#3A3F78" mid="#1C2050" bottom="#0B0E26" />
      <Stars frame={frame} />

      <Stage s={sA}>
        <HookStage frame={frame} start={frame > out - 20 ? out : hook} />
      </Stage>
      <Stage s={sB}>
        <LaunchStage frame={frame} start={b1} />
      </Stage>
      <Stage s={sC}>
        <FuseStage frame={frame} start={b2} end={b3} />
      </Stage>
      <Stage s={sD}>
        <StarsStage frame={frame} start={b3} />
      </Stage>
      <Stage s={sE}>
        <ColoursStage frame={frame} start={b4} />
      </Stage>
      <Stage s={sF}>
        <BlueStage frame={frame} start={rev} />
      </Stage>
    </>
  );
};
