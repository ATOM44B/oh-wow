// 3D scene for "how run-flat tyres work" (EP.27).
// Stages: rolling wheel → normal tyre full of air → puncture and collapse → sidewall cross-sections →
// run-flat holds the car with zero air → drive on up to 80 km.
import React, { useMemo } from "react";
import { useThree } from "@react-three/fiber";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import type { Segment } from "../timing";
import { aimCamera, ease, GradientSky, INK, kf, kf3, ORANGE, rand, TextSprite, window01 } from "./kit";

const RUBBER = "#1C1C20";
const SILVER = "#C9CDD3";
const AIR = "#4FA8FF";
const R = 1.6; // tyre outer radius
const RIM = 0.95; // rim radius
const W = 0.8; // tyre width (extrude depth)
const MAX_DROP = (R - RIM) * 0.88;

const Stage: React.FC<{ s: number; children: React.ReactNode }> = ({ s, children }) => {
  if (s <= 0.001) return null;
  const k = ease(s);
  return <group scale={[k, k, k]}>{children}</group>;
};

/** Tyre outline seen from the side, squashed flat where it meets the ground. */
const useTyreGeometry = (drop: number) => {
  const key = Math.round(drop * 200);
  return useMemo(() => {
    const d = key / 200;
    const bulge = (0.6 * d) / (R - RIM);
    const floor = -(R - d);
    const s = new THREE.Shape();
    const N = 120;
    for (let i = 0; i <= N; i++) {
      const t = (i / N) * Math.PI * 2;
      const down = Math.max(0, -Math.sin(t));
      const x = R * Math.cos(t) * (1 + bulge * down * down);
      const y = Math.max(R * Math.sin(t), floor);
      if (i === 0) s.moveTo(x, y);
      else s.lineTo(x, y);
    }
    const hole = new THREE.Path();
    hole.absarc(0, 0, RIM - 0.02, 0, Math.PI * 2, true);
    s.holes.push(hole);
    const g = new THREE.ExtrudeGeometry(s, { depth: W, bevelEnabled: true, bevelThickness: 0.14, bevelSize: 0.08, bevelSegments: 4, curveSegments: 48 });
    g.translate(0, 0, -W / 2);
    return g;
  }, [key]);
};

/** A wheel standing on the ground (y = 0). */
const Wheel: React.FC<{
  drop: number;
  spin: number;
  xray?: number; // 0 = solid tyre, 1 = see-through
  air?: number; // 0..1 of the air particles shown
  leak?: number; // 0..1 strength of the escaping jet
  frame: number;
  runflat?: boolean;
  nail?: number;
}> = ({ drop, spin, xray = 0, air = 0, leak = 0, frame, runflat, nail = 0 }) => {
  const geo = useTyreGeometry(drop);
  const cy = R - drop;
  const opacity = 1 - xray * 0.62;
  const N = 46;
  const floor = -(R - drop) + 0.12;
  const parts = [];
  for (let i = 0; i < N; i++) {
    if (i / N >= air) continue;
    const a = rand(i) * Math.PI * 2 + Math.sin(frame / 9 + i) * 0.05;
    const rr = RIM + 0.14 + rand(i + 50) * (R - RIM - 0.3);
    const x = Math.cos(a) * rr;
    const y = Math.sin(a) * rr;
    if (y < floor) continue;
    parts.push(
      <mesh key={i} position={[x, y, (rand(i + 9) - 0.5) * 0.5]}>
        <sphereGeometry args={[0.065, 10, 8]} />
        <meshStandardMaterial color={AIR} emissive={AIR} emissiveIntensity={0.5} />
      </mesh>,
    );
  }
  // escaping air jet from the nail hole (lower right of the tread)
  const holeA = -Math.PI / 3.2;
  const hx = Math.cos(holeA) * (R - 0.05);
  const hy = Math.max(Math.sin(holeA) * (R - 0.05), -(R - drop) + 0.05);
  const jet = [];
  if (leak > 0.01) {
    for (let i = 0; i < 10; i++) {
      const t = ((frame / 14 + i / 10) % 1 + 1) % 1;
      jet.push(
        <mesh key={i} position={[hx + t * 1.4, hy - t * 0.25 + (rand(i) - 0.5) * 0.3 * t, 0.2 + (rand(i + 3) - 0.5) * 0.4]}>
          <sphereGeometry args={[0.06 * (1 - t * 0.5), 10, 8]} />
          <meshStandardMaterial color={AIR} emissive={AIR} emissiveIntensity={0.5} transparent opacity={leak * (1 - t)} />
        </mesh>,
      );
    }
  }
  return (
    <group position={[0, cy, 0]}>
      <mesh geometry={geo}>
        <meshStandardMaterial color={RUBBER} roughness={0.8} transparent={opacity < 1} opacity={opacity} depthWrite={opacity >= 1} />
      </mesh>
      {runflat ? (
        <mesh position={[0, 0, W / 2 + 0.15]}>
          <ringGeometry args={[RIM + 0.26, RIM + 0.36, 64]} />
          <meshStandardMaterial color={ORANGE} roughness={0.5} emissive={ORANGE} emissiveIntensity={0.2} />
        </mesh>
      ) : null}
      {parts}
      {jet}
      {/* rim */}
      <group rotation={[0, 0, -spin]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[RIM, RIM, W + 0.1, 48]} />
          <meshStandardMaterial color="#8E939B" metalness={0.6} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0, W / 2 + 0.06]}>
          <ringGeometry args={[RIM - 0.12, RIM, 48]} />
          <meshStandardMaterial color={SILVER} metalness={0.7} roughness={0.25} side={THREE.DoubleSide} />
        </mesh>
        {[0, 1, 2, 3, 4].map((k) => (
          <mesh key={k} position={[0, 0, W / 2 + 0.08]} rotation={[0, 0, (k / 5) * Math.PI * 2]}>
            <boxGeometry args={[0.16, RIM * 1.8, 0.08]} />
            <meshStandardMaterial color={SILVER} metalness={0.7} roughness={0.25} />
          </mesh>
        ))}
        <mesh position={[0, 0, W / 2 + 0.12]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.24, 0.24, 0.1, 24]} />
          <meshStandardMaterial color={SILVER} metalness={0.7} roughness={0.25} />
        </mesh>
        <mesh position={[0, RIM - 0.2, W / 2 + 0.1]}>
          <sphereGeometry args={[0.06, 10, 8]} />
          <meshStandardMaterial color={ORANGE} />
        </mesh>
      </group>
      {nail > 0.01 ? (
        <group position={[hx, hy, 0.1]} rotation={[0, 0, holeA + Math.PI / 2]} scale={[nail, nail, nail]}>
          <mesh position={[0, -0.25, 0]}>
            <cylinderGeometry args={[0.03, 0.03, 0.5, 8]} />
            <meshStandardMaterial color="#9AA0A8" metalness={0.8} roughness={0.3} />
          </mesh>
          <mesh position={[0, -0.5, 0]}>
            <cylinderGeometry args={[0.12, 0.12, 0.04, 16]} />
            <meshStandardMaterial color="#9AA0A8" metalness={0.8} roughness={0.3} />
          </mesh>
        </group>
      ) : null}
    </group>
  );
};

const Road: React.FC<{ offset: number; width?: number }> = ({ offset, width = 14 }) => (
  <group>
    <mesh position={[0, -0.1, 0]}>
      <boxGeometry args={[width, 0.2, 4]} />
      <meshStandardMaterial color="#7D8189" roughness={0.9} />
    </mesh>
    {Array.from({ length: 9 }, (_, i) => {
      const x = ((((i * 1.8 - offset) % 16.2) + 16.2) % 16.2) - 8.1;
      if (Math.abs(x) > width / 2 - 0.5) return null;
      return (
        <mesh key={i} position={[x, 0.01, 1.4]}>
          <boxGeometry args={[0.9, 0.02, 0.14]} />
          <meshBasicMaterial color="#FFFFFF" />
        </mesh>
      );
    })}
  </group>
);

/** The car's weight, sitting on the axle. */
const CarWeight: React.FC<{ y: number }> = ({ y }) => (
  <group position={[0, y, 0]}>
    <mesh position={[0, (R + 0.35) / 2, -0.55]}>
      <boxGeometry args={[0.2, R + 0.35, 0.2]} />
      <meshStandardMaterial color="#555A62" metalness={0.5} roughness={0.4} />
    </mesh>
    <mesh position={[0, R + 0.7, -0.2]}>
      <boxGeometry args={[2.8, 0.7, 1.2]} />
      <meshStandardMaterial color="#2F5E8F" roughness={0.45} />
    </mesh>
    <TextSprite text="CAR" position={[0, R + 0.7, 0.6]} height={0.36} pill={false} fg="#FFFFFF" />
  </group>
);

const Gauge: React.FC<{ bar: number; position: [number, number, number]; opacity?: number }> = ({ bar, position, opacity = 1 }) => {
  const v = Math.max(0, Math.round(bar * 10) / 10);
  return <TextSprite text={`${v.toFixed(1)} bar`} position={position} height={0.38} bg={v < 0.05 ? "#E5484D" : "#FFFFFF"} fg={v < 0.05 ? "#FFFFFF" : INK} opacity={opacity} />;
};

/** Normal tyre: full of air (b1), then a nail and collapse (b2). */
const NormalStage: React.FC<{ frame: number; b1: number; b2: number }> = ({ frame, b1, b2 }) => {
  const nail = kf(frame, [[b2 + 4, 0], [b2 + 14, 1]]);
  const air = kf(frame, [[b2 + 18, 1], [b2 + 95, 0]]);
  const leak = window01(frame, b2 + 16, b2 + 100, 8);
  const drop = kf(frame, [[b2 + 30, 0.04], [b2 + 105, MAX_DROP]]);
  const bar = 2.4 * air;
  const labelAir = window01(frame, b1 + 20, b2 + 10, 10);
  const labelFlat = kf(frame, [[b2 + 95, 0], [b2 + 108, 1]]);
  return (
    <group>
      <Road offset={0} />
      <Wheel drop={drop} spin={0} xray={1} air={air} leak={leak} frame={frame} nail={nail} />
      <CarWeight y={R - drop} />
      <Gauge bar={bar} position={[-2.2, R + 0.1, 0.8]} />
      <TextSprite text="air holds it up" position={[0, -0.6, 1.6]} height={0.32} bg="#FFFFFF" opacity={labelAir} />
      <TextSprite text="sidewalls fold!" position={[0, -0.6, 1.6]} height={0.34} bg={INK} fg="#FFFFFF" opacity={labelFlat} />
    </group>
  );
};

/** Cut-through slice of a tyre on its rim. */
const Profile: React.FC<{ runflat: boolean; glow: number }> = ({ runflat, glow }) => {
  const shapes = useMemo(() => {
    const ext = (s: THREE.Shape) => {
      const g = new THREE.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: false, curveSegments: 24 });
      g.translate(0, 0, -0.25);
      return g;
    };
    const t = runflat ? 0.1 : 0.09;
    const wall = new THREE.Shape();
    wall.moveTo(-0.78, 0.18);
    wall.quadraticCurveTo(-1.32, 0.85, -1.1, 1.5);
    wall.lineTo(-1.1 + t, 1.5);
    wall.quadraticCurveTo(-1.32 + t, 0.85, -0.78 + t, 0.18);
    wall.closePath();
    const insert = new THREE.Shape();
    insert.moveTo(-0.7, 0.28);
    insert.quadraticCurveTo(-1.24, 0.85, -1.0, 1.42);
    insert.quadraticCurveTo(-0.78, 0.85, -0.7, 0.28);
    insert.closePath();
    const tread = new THREE.Shape();
    tread.moveTo(-1.12, 1.45);
    tread.lineTo(1.12, 1.45);
    tread.quadraticCurveTo(1.2, 1.72, 1.0, 1.76);
    tread.lineTo(-1.0, 1.76);
    tread.quadraticCurveTo(-1.2, 1.72, -1.12, 1.45);
    tread.closePath();
    return { wall: ext(wall), insert: ext(insert), tread: ext(tread) };
  }, [runflat]);
  return (
    <group>
      <mesh geometry={shapes.tread}>
        <meshStandardMaterial color={RUBBER} roughness={0.8} />
      </mesh>
      {[1, -1].map((sx) => (
        <group key={sx} scale={[sx, 1, 1]}>
          <mesh geometry={shapes.wall}>
            <meshStandardMaterial color={RUBBER} roughness={0.8} side={THREE.DoubleSide} />
          </mesh>
          {runflat ? (
            <mesh geometry={shapes.insert}>
              <meshStandardMaterial color={ORANGE} roughness={0.5} emissive={ORANGE} emissiveIntensity={glow * 0.6} side={THREE.DoubleSide} />
            </mesh>
          ) : null}
          {/* bead wire */}
          <mesh position={[-0.74, 0.18, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.08, 0.08, 0.5, 16]} />
            <meshStandardMaterial color="#B38B3C" metalness={0.6} roughness={0.35} />
          </mesh>
        </group>
      ))}
      {/* rim */}
      <mesh position={[0, 0.02, 0]}>
        <boxGeometry args={[1.62, 0.12, 0.56]} />
        <meshStandardMaterial color={SILVER} metalness={0.7} roughness={0.3} />
      </mesh>
      {[1, -1].map((sx) => (
        <mesh key={sx} position={[sx * 0.86, 0.17, 0]}>
          <boxGeometry args={[0.08, 0.38, 0.56]} />
          <meshStandardMaterial color={SILVER} metalness={0.7} roughness={0.3} />
        </mesh>
      ))}
    </group>
  );
};

const CrossSectionStage: React.FC<{ frame: number; start: number }> = ({ frame, start }) => {
  const glow = kf(frame, [[start + 35, 0], [start + 55, 1]]) * (0.6 + 0.4 * Math.sin((frame - start) / 5));
  const tag = kf(frame, [[start + 40, 0], [start + 54, 1]]);
  return (
    <group>
      <group position={[-1.55, 0, 0]}>
        <Profile runflat={false} glow={0} />
        <TextSprite text="normal" position={[0, -0.45, 0.4]} height={0.3} bg="#FFFFFF" />
      </group>
      <group position={[1.55, 0, 0]}>
        <Profile runflat glow={glow} />
        <TextSprite text="run-flat" position={[0, -0.45, 0.4]} height={0.32} bg={ORANGE} fg="#FFFFFF" />
      </group>
      <TextSprite text="extra-thick sidewalls" position={[1.55, 2.3, 0.4]} height={0.3} bg={INK} fg="#FFFFFF" opacity={tag} />
    </group>
  );
};

const RunFlatStage: React.FC<{ frame: number; start: number }> = ({ frame, start }) => {
  const nail = kf(frame, [[start + 4, 0], [start + 14, 1]]);
  const air = kf(frame, [[start + 18, 1], [start + 90, 0]]);
  const leak = window01(frame, start + 16, start + 95, 8);
  const drop = kf(frame, [[start + 30, 0.04], [start + 100, 0.14]]);
  const label = kf(frame, [[start + 96, 0], [start + 110, 1]]);
  return (
    <group>
      <Road offset={0} />
      <Wheel drop={drop} spin={0} xray={1} air={air} leak={leak} frame={frame} nail={nail} runflat />
      <CarWeight y={R - drop} />
      <Gauge bar={2.4 * air} position={[-2.2, R + 0.1, 0.8]} />
      <TextSprite text="still holding!" position={[0, -0.6, 1.6]} height={0.34} bg={ORANGE} fg="#FFFFFF" opacity={label} />
    </group>
  );
};

const DriveStage: React.FC<{ frame: number; start: number; end: number }> = ({ frame, start, end }) => {
  const t = frame - start;
  const dist = Math.round(kf(frame, [[start + 30, 0], [end - 60, 80]]));
  const offset = t * 0.16;
  return (
    <group>
      <Road offset={offset} width={16} />
      <Wheel drop={0.14} spin={offset / (R - 0.14)} frame={frame} runflat />
      <TextSprite text={`${dist} km`} position={[-2.0, R + 1.0, 0.6]} height={0.5} bg="#FFFFFF" />
      <TextSprite text="up to 80 km/h" position={[2.0, R + 1.0, 0.6]} height={0.36} bg={ORANGE} fg="#FFFFFF" />
      <Gauge bar={0} position={[0, -0.6, 1.6]} />
    </group>
  );
};

export const RunFlatScene: React.FC<{ segments: Segment[] }> = ({ segments }) => {
  const frame = useCurrentFrame();
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const [hook, b1, b2, b3, b4, rev, out] = segments.map((x) => x.from);
  const end = out + segments[segments.length - 1].duration;

  const sA = Math.max(window01(frame, -20, b1 + 12), window01(frame, out - 14, end + 30));
  const sB = window01(frame, b1 - 6, b3 + 10);
  const sD = window01(frame, b3 - 6, b4 + 10);
  const sE = window01(frame, b4 - 6, rev + 10);
  const sF = window01(frame, rev - 6, out + 10);

  const pos = kf3(frame, [
    [hook, [5.5, 2.8, 16.5]],
    [b1 - 14, [3.0, 2.4, 15.5]],
    [b1 + 24, [2.2, 3.4, 18.5]],
    [b2 - 10, [1.0, 3.0, 18.0]],
    [b2 + 60, [0.4, 2.8, 17.0]],
    [b3 - 14, [0.8, 2.2, 16.0]],
    [b3 + 22, [0, 2.0, 15.5]],
    [b4 - 14, [-0.6, 1.8, 15.0]],
    [b4 + 22, [-1.4, 3.4, 18.0]],
    [rev - 14, [-0.5, 3.0, 17.5]],
    [rev + 24, [4.0, 2.8, 16.5]],
    [out - 6, [2.6, 2.4, 16.0]],
    [out + 24, [5.0, 2.8, 16.5]],
    [end, [3.5, 2.4, 17.0]],
  ]);
  const look = kf3(frame, [
    [hook, [0, 1.4, 0]],
    [b1 + 24, [0, 2.8, 0]],
    [b3 - 14, [0, 2.6, 0]],
    [b3 + 22, [0, 0.9, 0]],
    [b4 - 14, [0, 0.9, 0]],
    [b4 + 22, [0, 2.8, 0]],
    [rev - 14, [0, 2.8, 0]],
    [rev + 24, [0, 1.5, 0]],
    [end, [0, 1.4, 0]],
  ]);
  aimCamera(camera, pos, look);

  const rollA = frame * 0.16;

  return (
    <>
      <ambientLight intensity={0.75} />
      <hemisphereLight args={["#FFFFFF", "#B8C4D4", 0.55]} />
      <directionalLight position={[4, 6, 8]} intensity={1.35} />
      <directionalLight position={[-5, 3, -4]} intensity={0.45} />
      <GradientSky top="#F3F6FA" mid="#DCE5F0" bottom="#B9C8DA" />

      <Stage s={sA}>
        <group rotation={[0, -0.35, 0]}>
          <Road offset={rollA} width={16} />
          <Wheel drop={0.04} spin={rollA / (R - 0.04)} frame={frame} runflat={frame > out - 20} />
        </group>
      </Stage>
      <Stage s={sB}>
        <NormalStage frame={frame} b1={b1} b2={b2} />
      </Stage>
      <Stage s={sD}>
        <CrossSectionStage frame={frame} start={b3} />
      </Stage>
      <Stage s={sE}>
        <RunFlatStage frame={frame} start={b4} />
      </Stage>
      <Stage s={sF}>
        <group rotation={[0, -0.35, 0]}>
          <DriveStage frame={frame} start={rev} end={out} />
        </group>
      </Stage>
    </>
  );
};
