// Cute 3D scene for "snowman facts" (EP.29).
// Stages: a cute snowman waving → 1380 book → Brussels 1511 with 110 snowmen → Japan 2 vs West 3 →
// snow just above 0°C (water = glue) → the 37 m Guinness snowwoman.
import React from "react";
import { useThree } from "@react-three/fiber";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import type { Segment } from "../timing";
import { aimCamera, ease, GradientSky, INK, kf, kf3, ORANGE, rand, TextSprite, window01 } from "./kit";

const SNOW = "#FBFDFF";
const PINK = "#FF9EB5";
const BLUSH = "#FFB3C1";
const MINT = "#8FD3C7";
const SKYBLUE = "#9CCBF0";
const LILAC = "#C9B6FF";
const BROWN = "#7A4B2A";

const Stage: React.FC<{ s: number; children: React.ReactNode }> = ({ s, children }) => {
  if (s <= 0.001) return null;
  const k = ease(s);
  return <group scale={[k, k, k]}>{children}</group>;
};

const Mat: React.FC<{ c: string; r?: number; m?: number; e?: number }> = ({ c, r = 0.55, m = 0, e = 0 }) => (
  <meshStandardMaterial color={c} roughness={r} metalness={m} emissive={c} emissiveIntensity={e} />
);

/** Big glossy cartoon eye. */
const Eye: React.FC<{ x: number; y: number; z: number; r: number; lashes?: boolean; blink?: number }> = ({ x, y, z, r, lashes, blink = 1 }) => (
  <group position={[x, y, z]} scale={[1, blink, 1]}>
    <mesh>
      <sphereGeometry args={[r, 20, 16]} />
      <Mat c="#141418" r={0.15} />
    </mesh>
    <mesh position={[r * 0.35, r * 0.4, r * 0.75]}>
      <sphereGeometry args={[r * 0.32, 12, 10]} />
      <meshBasicMaterial color="#FFFFFF" />
    </mesh>
    {lashes
      ? [-0.6, 0, 0.6].map((a) => (
          <mesh key={a} position={[Math.sin(a) * r * 1.05 + (x < 0 ? -r * 0.3 : r * 0.3), r * 1.05, 0]} rotation={[0, 0, -a + (x < 0 ? 0.4 : -0.4)]}>
            <boxGeometry args={[r * 0.18, r * 0.6, r * 0.1]} />
            <Mat c="#141418" />
          </mesh>
        ))
      : null}
  </group>
);

/** A cute snowman. balls = 2 (Japanese yukidaruma) or 3. Stands on y = 0. */
const CuteSnowman: React.FC<{
  frame: number;
  balls?: 2 | 3;
  wave?: boolean;
  hat?: "beanie" | "bucket" | "bow" | "none";
  scarf?: string;
  lashes?: boolean;
  seed?: number;
  arms?: boolean;
}> = ({ frame, balls = 3, wave, hat = "beanie", scarf = ORANGE, lashes, seed = 0, arms = true }) => {
  const bounce = Math.abs(Math.sin(frame / 9 + seed)) * 0.08;
  const squash = 1 - bounce * 0.6;
  const r1 = 0.75;
  const r2 = 0.55;
  const rh = balls === 2 ? 0.62 : 0.45;
  const y1 = r1 * 0.95;
  const y2 = balls === 3 ? y1 + r1 * 0.8 + r2 * 0.8 : y1;
  const yh = balls === 3 ? y2 + r2 * 0.75 + rh * 0.85 : y1 + r1 * 0.78 + rh * 0.85;
  const blinkT = (frame + seed * 37) % 90;
  const blink = blinkT < 4 ? 0.15 : 1;
  const waveA = wave ? 0.9 + 0.45 * Math.sin(frame / 5) : 0.25;
  const armY = balls === 3 ? y2 : y1 + 0.15;
  const armR = balls === 3 ? r2 : r1;
  return (
    <group position={[0, bounce, 0]} scale={[1 + bounce * 0.3, squash, 1 + bounce * 0.3]}>
      <mesh position={[0, y1, 0]}>
        <sphereGeometry args={[r1, 36, 28]} />
        <Mat c={SNOW} r={0.85} />
      </mesh>
      {balls === 3 ? (
        <mesh position={[0, y2, 0]}>
          <sphereGeometry args={[r2, 36, 28]} />
          <Mat c={SNOW} r={0.85} />
        </mesh>
      ) : null}
      {/* buttons */}
      {(balls === 3 ? [y2 + 0.12, y2 - 0.18, y1 + 0.15] : [y1 + 0.1, y1 - 0.25]).map((y, i) => (
        <mesh key={i} position={[0, y, (balls === 3 && i < 2 ? r2 : r1) * 0.97]}>
          <sphereGeometry args={[0.06, 12, 10]} />
          <Mat c={i % 2 ? PINK : MINT} />
        </mesh>
      ))}
      {/* head */}
      <group position={[0, yh, 0]}>
        <mesh>
          <sphereGeometry args={[rh, 36, 28]} />
          <Mat c={SNOW} r={0.85} />
        </mesh>
        <Eye x={-rh * 0.36} y={rh * 0.18} z={rh * 0.86} r={rh * 0.17} lashes={lashes} blink={blink} />
        <Eye x={rh * 0.36} y={rh * 0.18} z={rh * 0.86} r={rh * 0.17} lashes={lashes} blink={blink} />
        {[-1, 1].map((sx) => (
          <mesh key={sx} position={[sx * rh * 0.6, -rh * 0.12, rh * 0.76]} scale={[1, 0.6, 0.3]}>
            <sphereGeometry args={[rh * 0.16, 14, 10]} />
            <meshStandardMaterial color={BLUSH} emissive={BLUSH} emissiveIntensity={0.35} transparent opacity={0.9} />
          </mesh>
        ))}
        {/* carrot nose */}
        <mesh position={[0, -rh * 0.02, rh * 1.02]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[rh * 0.11, rh * 0.42, 14]} />
          <Mat c={ORANGE} />
        </mesh>
        {/* smile */}
        <mesh position={[0, -rh * 0.28, rh * 0.9]} rotation={[0.2, 0, Math.PI]}>
          <torusGeometry args={[rh * 0.16, rh * 0.035, 8, 20, Math.PI]} />
          <Mat c="#141418" />
        </mesh>
        {hat === "beanie" ? (
          <group position={[0, rh * 0.62, 0]}>
            <mesh scale={[1, 0.75, 1]}>
              <sphereGeometry args={[rh * 0.82, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
              <Mat c={LILAC} r={0.9} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[rh * 0.8, rh * 0.12, 10, 32]} />
              <Mat c="#FFFFFF" r={0.95} />
            </mesh>
            <mesh position={[0, rh * 0.7, 0]}>
              <sphereGeometry args={[rh * 0.2, 14, 12]} />
              <Mat c={PINK} r={0.95} />
            </mesh>
          </group>
        ) : hat === "bucket" ? (
          <group position={[0, rh * 0.78, 0]} rotation={[0, 0, 0.12]}>
            <mesh>
              <cylinderGeometry args={[rh * 0.55, rh * 0.7, rh * 0.55, 24]} />
              <Mat c={SKYBLUE} r={0.4} />
            </mesh>
            <mesh position={[0, -rh * 0.27, 0]}>
              <cylinderGeometry args={[rh * 0.78, rh * 0.78, 0.04, 24]} />
              <Mat c={SKYBLUE} r={0.4} />
            </mesh>
          </group>
        ) : hat === "bow" ? (
          <group position={[rh * 0.45, rh * 0.75, 0.1]} rotation={[0, 0, -0.4]}>
            {[-1, 1].map((sx) => (
              <mesh key={sx} position={[sx * rh * 0.22, 0, 0]} rotation={[0, 0, sx * Math.PI / 2]}>
                <coneGeometry args={[rh * 0.2, rh * 0.38, 12]} />
                <Mat c={PINK} />
              </mesh>
            ))}
            <mesh>
              <sphereGeometry args={[rh * 0.1, 12, 10]} />
              <Mat c={PINK} />
            </mesh>
          </group>
        ) : null}
      </group>
      {/* scarf */}
      <group position={[0, yh - rh * 0.88, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[rh * 0.72, rh * 0.15, 12, 32]} />
          <Mat c={scarf} r={0.9} />
        </mesh>
        <mesh position={[rh * 0.4, -rh * 0.35, rh * 0.62]} rotation={[0.15, 0, 0.2]}>
          <boxGeometry args={[rh * 0.26, rh * 0.7, rh * 0.1]} />
          <Mat c={scarf} r={0.9} />
        </mesh>
      </group>
      {/* stick arms */}
      {arms
        ? [-1, 1].map((sx) => (
            <group key={sx} position={[sx * armR * 0.92, armY, 0]} rotation={[0, 0, sx * (sx > 0 ? waveA : 0.25) * -1 - sx * Math.PI / 2 + sx * 1.2]}>
              <mesh position={[sx * 0.32, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.03, 0.035, 0.65, 8]} />
                <Mat c={BROWN} />
              </mesh>
              <mesh position={[sx * 0.66, 0, 0]}>
                <sphereGeometry args={[0.09, 12, 10]} />
                <Mat c={sx > 0 ? PINK : MINT} r={0.9} />
              </mesh>
            </group>
          ))
        : null}
    </group>
  );
};

const PineTree: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <group scale={[s, s, s]}>
    <mesh position={[0, 0.2, 0]}>
      <cylinderGeometry args={[0.1, 0.12, 0.4, 8]} />
      <Mat c={BROWN} />
    </mesh>
    {[
      [0.7, 0.8, 0.7],
      [0.55, 0.7, 1.15],
      [0.38, 0.6, 1.55],
    ].map(([r, h, y], i) => (
      <group key={i}>
        <mesh position={[0, y, 0]}>
          <coneGeometry args={[r, h, 16]} />
          <Mat c="#5FBF8F" />
        </mesh>
        <mesh position={[0, y + h * 0.18, 0]}>
          <coneGeometry args={[r * 0.75, h * 0.5, 16]} />
          <Mat c={SNOW} r={0.9} />
        </mesh>
      </group>
    ))}
  </group>
);

const SnowGround: React.FC<{ w?: number }> = ({ w = 12 }) => (
  <mesh position={[0, -0.06, 0]}>
    <cylinderGeometry args={[w / 2, w / 2, 0.12, 48]} />
    <Mat c="#FFFFFF" r={0.95} />
  </mesh>
);

const Snowfall: React.FC<{ frame: number }> = ({ frame }) => (
  <group>
    {Array.from({ length: 70 }, (_, i) => {
      const x = (rand(i) - 0.5) * 14;
      const z = (rand(i + 100) - 0.5) * 8;
      const y = 7 - ((((frame * (0.018 + rand(i + 7) * 0.02) + rand(i + 3) * 8) % 8) + 8) % 8);
      return (
        <mesh key={i} position={[x + Math.sin(frame / 30 + i) * 0.2, y, z]}>
          <sphereGeometry args={[0.05, 8, 6]} />
          <meshBasicMaterial color="#FFFFFF" />
        </mesh>
      );
    })}
  </group>
);

const HookStage: React.FC<{ frame: number }> = ({ frame }) => (
  <group>
    <SnowGround />
    <CuteSnowman frame={frame} wave />
    <group position={[-2.2, 0, -1.0]}>
      <PineTree s={1.1} />
    </group>
    <group position={[2.3, 0, -1.2]}>
      <PineTree s={0.9} />
    </group>
  </group>
);

const BookStage: React.FC<{ frame: number; start: number }> = ({ frame, start }) => {
  const open = kf(frame, [[start + 5, 0], [start + 35, 1]]);
  const pop = kf(frame, [[start + 45, 0], [start + 65, 1]]);
  const tag = kf(frame, [[start + 60, 0], [start + 74, 1]]);
  const lines = [];
  for (let i = 0; i < 6; i++) {
    lines.push(
      <mesh key={i} position={[-1.0, 0.13, -0.55 + i * 0.22]}>
        <boxGeometry args={[1.1 - (i % 3) * 0.2, 0.01, 0.04]} />
        <Mat c="#C9B48E" />
      </mesh>,
    );
  }
  return (
    <group rotation={[0.5, 0, 0]} position={[0, 0.6, 0]}>
      {/* left page */}
      <group rotation={[0, 0, (1 - open) * 1.4]}>
        <mesh position={[-1.0, 0.05, 0]}>
          <boxGeometry args={[1.9, 0.12, 1.6]} />
          <Mat c="#FFF3DC" r={0.9} />
        </mesh>
        {lines}
      </group>
      {/* right page */}
      <mesh position={[1.0, 0.05, 0]}>
        <boxGeometry args={[1.9, 0.12, 1.6]} />
        <Mat c="#FFF3DC" r={0.9} />
      </mesh>
      {/* cover */}
      <mesh position={[0, -0.04, 0]}>
        <boxGeometry args={[4.0, 0.08, 1.75]} />
        <Mat c="#8C4A2F" />
      </mesh>
      {/* tiny snowman in the margin */}
      <group position={[1.35, 0.1, 0.15]} rotation={[-0.5, 0, 0]} scale={[0.32 * pop, 0.32 * pop, 0.32 * pop]}>
        <CuteSnowman frame={frame} hat="none" arms={false} seed={2} />
      </group>
      <mesh position={[1.35, 0.13, 0.15]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.42, 0.48, 40]} />
        <meshBasicMaterial color={ORANGE} transparent opacity={pop} />
      </mesh>
      <group rotation={[-0.5, 0, 0]}>
        <TextSprite text="1380" position={[0, 1.6, 0]} height={0.55} bg={ORANGE} fg="#FFFFFF" opacity={tag} />
        <TextSprite text="a margin doodle" position={[0, -0.9, 0.9]} height={0.3} bg="#FFFFFF" opacity={tag} />
      </group>
    </group>
  );
};

const House: React.FC<{ c: string; h?: number }> = ({ c, h = 1.0 }) => (
  <group>
    <mesh position={[0, h / 2, 0]}>
      <boxGeometry args={[0.8, h, 0.7]} />
      <Mat c={c} />
    </mesh>
    <mesh position={[0, h + 0.28, 0]} rotation={[0, Math.PI / 4, 0]}>
      <coneGeometry args={[0.62, 0.55, 4]} />
      <Mat c="#B5603C" />
    </mesh>
    <mesh position={[0, h + 0.45, 0]} rotation={[0, Math.PI / 4, 0]}>
      <coneGeometry args={[0.36, 0.22, 4]} />
      <Mat c={SNOW} />
    </mesh>
    <mesh position={[0, h * 0.55, 0.36]}>
      <boxGeometry args={[0.22, 0.26, 0.02]} />
      <Mat c="#FFE08A" e={0.5} />
    </mesh>
  </group>
);

const BrusselsStage: React.FC<{ frame: number; start: number; end: number }> = ({ frame, start, end }) => {
  const count = Math.round(kf(frame, [[start + 30, 0], [end - 50, 110]]));
  const minis = [];
  for (let i = 0; i < 14; i++) {
    const t0 = start + 25 + i * 8;
    const p = kf(frame, [[t0, 0], [t0 + 10, 1]]);
    if (p <= 0.001) continue;
    const row = i % 2;
    const x = -3.0 + (i / 13) * 6.0;
    minis.push(
      <group key={i} position={[x, 0, 0.6 + row * 0.7]} scale={[0.28 * p, 0.28 * p, 0.28 * p]}>
        <CuteSnowman frame={frame} seed={i} hat={i % 3 === 0 ? "beanie" : i % 3 === 1 ? "bucket" : "none"} scarf={[ORANGE, PINK, MINT][i % 3]} arms={false} />
      </group>,
    );
  }
  return (
    <group>
      <SnowGround w={9} />
      {/* little town */}
      {[
        [-2.6, "#F6D6A8", 1.0],
        [-1.7, "#F7C6C6", 1.3],
        [1.7, "#CDE7D8", 1.1],
        [2.6, "#D9D2F5", 1.4],
      ].map(([x, c, h], i) => (
        <group key={i} position={[x as number, 0, -1.2]}>
          <House c={c as string} h={h as number} />
        </group>
      ))}
      {/* town hall tower */}
      <group position={[0, 0, -1.5]}>
        <mesh position={[0, 0.85, 0]}>
          <boxGeometry args={[1.2, 1.7, 0.8]} />
          <Mat c="#EDE3D3" />
        </mesh>
        <mesh position={[0, 2.1, 0]}>
          <boxGeometry args={[0.5, 0.8, 0.5]} />
          <Mat c="#EDE3D3" />
        </mesh>
        <mesh position={[0, 2.75, 0]} rotation={[0, Math.PI / 4, 0]}>
          <coneGeometry args={[0.42, 0.5, 4]} />
          <Mat c="#B5603C" />
        </mesh>
        <mesh position={[0, 2.1, 0.26]}>
          <circleGeometry args={[0.16, 20]} />
          <Mat c="#FFFFFF" />
        </mesh>
      </group>
      {minis}
      <TextSprite text={`${count} snowmen`} position={[0, -0.55, 2.0]} height={0.42} bg="#FFFFFF" opacity={count > 0 ? 1 : 0} />
      <TextSprite text="Brussels · 1511" position={[0, -1.15, 2.0]} height={0.32} bg={INK} fg="#FFFFFF" />
    </group>
  );
};

const JapanStage: React.FC<{ frame: number; start: number }> = ({ frame, start }) => {
  const dropJ = kf(frame, [[start + 10, 3], [start + 28, 0]]);
  const dropW = kf(frame, [[start + 30, 3], [start + 48, 0]]);
  const tag = kf(frame, [[start + 50, 0], [start + 64, 1]]);
  return (
    <group>
      <SnowGround w={9} />
      <group position={[-1.3, dropJ, 0]}>
        <CuteSnowman frame={frame} balls={2} hat="bucket" scarf={PINK} arms={false} seed={1} />
      </group>
      <group position={[1.3, dropW, 0]} scale={0.85}>
        <CuteSnowman frame={frame} balls={3} hat="beanie" seed={3} />
      </group>
      <TextSprite text="Japan: 2" position={[-1.3, -0.5, 1.4]} height={0.38} bg={ORANGE} fg="#FFFFFF" opacity={tag} />
      <TextSprite text="West: 3" position={[1.3, -0.5, 1.4]} height={0.38} bg="#FFFFFF" opacity={tag} />
    </group>
  );
};

const Flake: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <group scale={[s, s, s]}>
    {[0, 1, 2].map((k) => (
      <group key={k} rotation={[0, 0, (k * Math.PI) / 3]}>
        <mesh>
          <boxGeometry args={[0.9, 0.07, 0.07]} />
          <meshStandardMaterial color="#BFE3FF" roughness={0.2} metalness={0.1} emissive="#9CCBF0" emissiveIntensity={0.3} />
        </mesh>
        {[-0.3, 0.3].map((x) => (
          <group key={x} position={[x, 0, 0]}>
            <mesh rotation={[0, 0, 0.8]} position={[Math.sign(x) * 0.06, 0.06, 0]}>
              <boxGeometry args={[0.2, 0.05, 0.05]} />
              <meshStandardMaterial color="#BFE3FF" roughness={0.2} />
            </mesh>
            <mesh rotation={[0, 0, -0.8]} position={[Math.sign(x) * 0.06, -0.06, 0]}>
              <boxGeometry args={[0.2, 0.05, 0.05]} />
              <meshStandardMaterial color="#BFE3FF" roughness={0.2} />
            </mesh>
          </group>
        ))}
      </group>
    ))}
  </group>
);

const GlueStage: React.FC<{ frame: number; start: number }> = ({ frame, start }) => {
  const fill = kf(frame, [[start + 10, 0], [start + 40, 1]]);
  const drops = kf(frame, [[start + 60, 0], [start + 80, 1]]);
  const together = kf(frame, [[start + 85, 0], [start + 120, 1]]);
  const tag = kf(frame, [[start + 80, 0], [start + 94, 1]]);
  const flakes: [number, number][] = [
    [-0.55, 0.5],
    [0.55, 0.5],
    [0, -0.45],
  ];
  return (
    <group>
      {/* thermometer */}
      <group position={[-1.5, 0.5, 0]} scale={0.8}>
        <mesh position={[0, 1.4, 0]}>
          <capsuleGeometry args={[0.2, 2.4, 8, 16]} />
          <meshStandardMaterial color="#FFFFFF" transparent opacity={0.55} roughness={0.1} />
        </mesh>
        <mesh position={[0, 0.0, 0]}>
          <sphereGeometry args={[0.36, 20, 16]} />
          <Mat c="#FF6B6B" />
        </mesh>
        <mesh position={[0, 0.2 + 0.6 * fill, 0]}>
          <cylinderGeometry args={[0.1, 0.1, 0.4 + 1.2 * fill, 12]} />
          <Mat c="#FF6B6B" />
        </mesh>
        <mesh position={[0.3, 1.4, 0]}>
          <boxGeometry args={[0.25, 0.05, 0.05]} />
          <Mat c={INK} />
        </mesh>
        <TextSprite text="0°C" position={[0.85, 1.4, 0.2]} height={0.34} bg="#FFFFFF" />
      </group>
      {/* crystals with meltwater between them */}
      <group position={[0.9, 1.6, 0]}>
        {flakes.map(([x, y], i) => (
          <group key={i} position={[x * (1.6 - 0.55 * together), y * (1.6 - 0.55 * together), 0]} rotation={[0, 0, frame / 60 + i]}>
            <Flake s={1.1} />
          </group>
        ))}
        {drops > 0.01
          ? [
              [0, 0.5],
              [-0.3, 0],
              [0.3, 0],
            ].map(([x, y], i) => (
              <mesh key={i} position={[x * (1.6 - 0.55 * together), y * (1.6 - 0.55 * together), 0.1]} scale={[drops, drops * 1.2, drops]}>
                <sphereGeometry args={[0.14, 16, 12]} />
                <meshStandardMaterial color="#4FA8FF" roughness={0.05} metalness={0.2} emissive="#4FA8FF" emissiveIntensity={0.3} transparent opacity={0.9} />
              </mesh>
            ))
          : null}
      </group>
      <TextSprite text="water = glue" position={[0.9, -0.35, 0.6]} height={0.42} bg={ORANGE} fg="#FFFFFF" opacity={tag} />
    </group>
  );
};

const Person: React.FC = () => (
  <group>
    <mesh position={[0, 0.25, 0]}>
      <capsuleGeometry args={[0.08, 0.3, 4, 8]} />
      <Mat c={SKYBLUE} />
    </mesh>
    <mesh position={[0, 0.55, 0]}>
      <sphereGeometry args={[0.09, 12, 10]} />
      <Mat c="#F2C7A5" />
    </mesh>
  </group>
);

const GiantStage: React.FC<{ frame: number; start: number }> = ({ frame, start }) => {
  const grow = kf(frame, [[start + 5, 0.15], [start + 70, 1]]);
  const arrow = kf(frame, [[start + 70, 0], [start + 95, 1]]);
  const tag = kf(frame, [[start + 95, 0], [start + 108, 1]]);
  const H = 4.3; // height of the giant in scene units
  return (
    <group>
      <SnowGround w={9} />
      <group position={[0.2, 0, -0.4]} scale={[1.45 * grow, 1.45 * grow, 1.45 * grow]}>
        <CuteSnowman frame={frame} hat="bow" scarf={PINK} lashes seed={5} />
      </group>
      <group position={[-1.6, 0, 1.0]} scale={0.9}>
        <Person />
      </group>
      <TextSprite text="you" position={[-1.6, 0.95, 1.1]} height={0.22} bg="#FFFFFF" />
      {/* height arrow */}
      <group position={[2.2, 0, 0.2]}>
        <mesh position={[0, (H * arrow) / 2, 0]}>
          <cylinderGeometry args={[0.035, 0.035, H * arrow + 0.01, 8]} />
          <Mat c={ORANGE} />
        </mesh>
        {arrow > 0.95 ? (
          <>
            <mesh position={[0, H, 0]}>
              <coneGeometry args={[0.12, 0.25, 12]} />
              <Mat c={ORANGE} />
            </mesh>
            <mesh position={[0, 0.1, 0]} rotation={[Math.PI, 0, 0]}>
              <coneGeometry args={[0.12, 0.25, 12]} />
              <Mat c={ORANGE} />
            </mesh>
          </>
        ) : null}
        <TextSprite text="37 m" position={[0, H * 0.55, 0.3]} height={0.5} bg={ORANGE} fg="#FFFFFF" opacity={tag} />
      </group>
      <TextSprite text="snowwoman!" position={[0.2, -0.55, 1.6]} height={0.4} bg={PINK} fg="#FFFFFF" opacity={tag} />
    </group>
  );
};

export const SnowmanScene: React.FC<{ segments: Segment[] }> = ({ segments }) => {
  const frame = useCurrentFrame();
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const [hook, b1, b2, b3, b4, rev, out] = segments.map((x) => x.from);
  const end = out + segments[segments.length - 1].duration;

  const sA = Math.max(window01(frame, -20, b1 + 12), window01(frame, out - 14, end + 30));
  const sB = window01(frame, b1 - 6, b2 + 10);
  const sC = window01(frame, b2 - 6, b3 + 10);
  const sD = window01(frame, b3 - 6, b4 + 10);
  const sE = window01(frame, b4 - 6, rev + 10);
  const sF = window01(frame, rev - 6, out + 10);

  const pos = kf3(frame, [
    [hook, [3.0, 2.8, 14.5]],
    [b1 - 14, [1.2, 2.4, 13.0]],
    [b1 + 24, [1.5, 3.4, 12.0]],
    [b2 - 20, [-0.5, 3.0, 11.5]],
    [b2 + 22, [1.5, 3.2, 15.0]],
    [b3 - 14, [-0.5, 2.8, 14.5]],
    [b3 + 22, [1.5, 2.6, 13.0]],
    [b4 - 14, [-1.0, 2.2, 12.5]],
    [b4 + 22, [0.5, 2.2, 12.5]],
    [rev - 14, [-0.5, 2.0, 12.0]],
    [rev + 24, [2.5, 1.6, 15.0]],
    [out - 6, [1.0, 2.2, 16.0]],
    [out + 24, [3.0, 2.8, 14.5]],
    [end, [1.8, 2.6, 15.0]],
  ]);
  const look = kf3(frame, [
    [hook, [0, 2.3, 0]],
    [b1 - 14, [0, 2.2, 0]],
    [b1 + 24, [0, 1.0, 0]],
    [b2 - 20, [0, 1.0, 0]],
    [b2 + 22, [0, 1.9, 0]],
    [b3 - 14, [0, 1.6, 0]],
    [b3 + 22, [0, 1.6, 0]],
    [b4 + 22, [0, 1.6, 0]],
    [rev + 24, [0, 2.4, 0]],
    [out - 6, [0, 2.6, 0]],
    [out + 24, [0, 2.3, 0]],
    [end, [0, 2.3, 0]],
  ]);
  aimCamera(camera, pos, look);

  return (
    <>
      <ambientLight intensity={0.85} />
      <hemisphereLight args={["#FFFFFF", "#D8C8F0", 0.55]} />
      <directionalLight position={[4, 6, 8]} intensity={1.25} />
      <directionalLight position={[-5, 3, -4]} intensity={0.45} />
      <GradientSky top="#F4F1FF" mid="#E3ECFA" bottom="#CFE0F5" />
      <Snowfall frame={frame} />

      <Stage s={sA}>
        <HookStage frame={frame} />
      </Stage>
      <Stage s={sB}>
        <BookStage frame={frame} start={b1} />
      </Stage>
      <Stage s={sC}>
        <BrusselsStage frame={frame} start={b2} end={b3} />
      </Stage>
      <Stage s={sD}>
        <JapanStage frame={frame} start={b3} />
      </Stage>
      <Stage s={sE}>
        <GlueStage frame={frame} start={b4} />
      </Stage>
      <Stage s={sF}>
        <GiantStage frame={frame} start={rev} />
      </Stage>
    </>
  );
};
