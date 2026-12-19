// 3D scene for "how a digital camera turns light into a file" (EP.25).
// Six small stages, one per narration line; the camera flies between them.
import React, { useMemo } from "react";
import { useThree } from "@react-three/fiber";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import type { Segment } from "../timing";
import { aimCamera, ease, GradientSky, INK, kf, kf3, ORANGE, rand, rr, TextSprite, window01 } from "./kit";

const GOLD = "#C9A227";
const CHARGE = "#2E8BFF";

/** Scales a stage in and out; renders nothing while hidden. */
const Stage: React.FC<{ s: number; children: React.ReactNode; position?: [number, number, number] }> = ({ s, children, position = [0, 0, 0] }) => {
  if (s <= 0.001) return null;
  const k = ease(s);
  return (
    <group position={position} scale={[k, k, k]}>
      {children}
    </group>
  );
};

const Chip: React.FC<{ label: string; glow?: number; size?: number }> = ({ label, glow = 0, size = 1.05 }) => {
  const pins = Array.from({ length: 5 }, (_, i) => -size / 2 + (size / 6) * (i + 1));
  return (
    <group>
      <mesh>
        <boxGeometry args={[size, size, 0.22]} />
        <meshStandardMaterial color="#17181C" roughness={0.45} emissive={ORANGE} emissiveIntensity={glow} />
      </mesh>
      {pins.map((p, i) => (
        <React.Fragment key={i}>
          <mesh position={[p, size / 2 + 0.07, -0.05]}>
            <boxGeometry args={[0.08, 0.16, 0.05]} />
            <meshStandardMaterial color={GOLD} metalness={0.6} roughness={0.35} />
          </mesh>
          <mesh position={[p, -size / 2 - 0.07, -0.05]}>
            <boxGeometry args={[0.08, 0.16, 0.05]} />
            <meshStandardMaterial color={GOLD} metalness={0.6} roughness={0.35} />
          </mesh>
          <mesh position={[size / 2 + 0.07, p, -0.05]}>
            <boxGeometry args={[0.16, 0.08, 0.05]} />
            <meshStandardMaterial color={GOLD} metalness={0.6} roughness={0.35} />
          </mesh>
          <mesh position={[-size / 2 - 0.07, p, -0.05]}>
            <boxGeometry args={[0.16, 0.08, 0.05]} />
            <meshStandardMaterial color={GOLD} metalness={0.6} roughness={0.35} />
          </mesh>
        </React.Fragment>
      ))}
      <TextSprite text={label} position={[0, 0, 0.2]} height={0.26} pill={false} fg={ORANGE} />
    </group>
  );
};

/** A stylised camera body (no brand marks), lens facing +z. */
const CameraBody: React.FC = () => {
  const body = useMemo(
    () =>
      new THREE.ExtrudeGeometry(rr(3.0, 1.9, 0.28, new THREE.Shape()), {
        depth: 0.9,
        bevelEnabled: true,
        bevelThickness: 0.08,
        bevelSize: 0.08,
        bevelSegments: 4,
        curveSegments: 16,
      }),
    [],
  );
  return (
    <group>
      <mesh geometry={body} position={[0, 0, -0.45]}>
        <meshStandardMaterial color="#25262B" roughness={0.55} />
      </mesh>
      {/* viewfinder hump */}
      <mesh position={[0.15, 1.12, 0]}>
        <boxGeometry args={[1.0, 0.45, 0.9]} />
        <meshStandardMaterial color="#25262B" roughness={0.55} />
      </mesh>
      {/* grip */}
      <mesh position={[-1.18, -0.05, 0.62]}>
        <boxGeometry args={[0.55, 1.75, 0.32]} />
        <meshStandardMaterial color="#141417" roughness={0.9} />
      </mesh>
      {/* shutter button */}
      <mesh position={[-1.1, 1.06, 0.05]}>
        <cylinderGeometry args={[0.17, 0.17, 0.14, 24]} />
        <meshStandardMaterial color={ORANGE} roughness={0.4} />
      </mesh>
      {/* lens barrel */}
      <mesh position={[0.25, -0.05, 0.95]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.78, 0.8, 1.0, 48]} />
        <meshStandardMaterial color="#111114" roughness={0.5} />
      </mesh>
      <mesh position={[0.25, -0.05, 1.3]}>
        <torusGeometry args={[0.72, 0.045, 12, 48]} />
        <meshStandardMaterial color={ORANGE} roughness={0.4} />
      </mesh>
      {/* glass */}
      <mesh position={[0.25, -0.05, 1.46]}>
        <circleGeometry args={[0.62, 48]} />
        <meshStandardMaterial color="#3E6E9C" roughness={0.08} metalness={0.4} emissive="#1B3A5C" emissiveIntensity={0.4} />
      </mesh>
      <mesh position={[0.02, 0.2, 1.47]}>
        <circleGeometry args={[0.13, 24]} />
        <meshBasicMaterial color="#FFFFFF" transparent opacity={0.7} />
      </mesh>
    </group>
  );
};

/** Brightness of the little "photo" (sun over hills) at photosite (i, j); j = 0 is the bottom row. */
const picture = (i: number, j: number, cols: number, rows: number) => {
  const u = i / (cols - 1);
  const v = j / (rows - 1);
  const dx = u - 0.72;
  const dy = v - 0.72;
  if (dx * dx + dy * dy < 0.028) return 1;
  if (v < 0.3 + 0.12 * Math.sin(u * 7)) return 0.18;
  return 0.42 + 0.35 * v;
};

const SensorStage: React.FC<{ frame: number; start: number }> = ({ frame, start }) => {
  const cols = 16;
  const rows = 12;
  const pitch = 0.22;
  const light = (j: number) => kf(frame, [
    [start + 25 + (rows - 1 - j) * 4, 0],
    [start + 45 + (rows - 1 - j) * 4, 1],
  ]);
  const beam = kf(frame, [
    [start + 5, 0],
    [start + 25, 1],
  ]);
  const sites = [];
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      const b = picture(i, j, cols, rows) * light(j);
      sites.push(
        <mesh key={`${i}-${j}`} position={[(i - (cols - 1) / 2) * pitch, (j - (rows - 1) / 2) * pitch, 0.04]}>
          <boxGeometry args={[0.18, 0.18, 0.06]} />
          <meshStandardMaterial color="#3A4256" roughness={0.4} emissive="#FFD98A" emissiveIntensity={b * 1.6} />
        </mesh>,
      );
    }
  }
  return (
    <group>
      <mesh position={[0, 0, -0.06]}>
        <boxGeometry args={[cols * pitch + 0.3, rows * pitch + 0.3, 0.1]} />
        <meshStandardMaterial color="#1C2230" roughness={0.6} />
      </mesh>
      {/* gold frame */}
      {[
        [0, (rows * pitch) / 2 + 0.2, cols * pitch + 0.5, 0.1],
        [0, -(rows * pitch) / 2 - 0.2, cols * pitch + 0.5, 0.1],
        [(cols * pitch) / 2 + 0.2, 0, 0.1, rows * pitch + 0.5],
        [-(cols * pitch) / 2 - 0.2, 0, 0.1, rows * pitch + 0.5],
      ].map(([x, y, w, h], k) => (
        <mesh key={k} position={[x, y, -0.04]}>
          <boxGeometry args={[w, h, 0.12]} />
          <meshStandardMaterial color={GOLD} metalness={0.6} roughness={0.35} />
        </mesh>
      ))}
      {sites}
      {/* lens and light */}
      <mesh position={[0, 0, 3.2]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[1.15, 1.15, 0.12, 48]} />
        <meshStandardMaterial color="#9CCBF0" transparent opacity={0.35} roughness={0.05} depthWrite={false} />
      </mesh>
      <mesh position={[0, 0, 3.2]}>
        <torusGeometry args={[1.15, 0.05, 12, 64]} />
        <meshStandardMaterial color={ORANGE} />
      </mesh>
      {beam > 0.001 ? (
        <>
          <mesh position={[0, 0, 1.6]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[1.1, 1.95, 3.2, 48, 1, true]} />
            <meshBasicMaterial color="#FFE08A" transparent opacity={0.16 * beam} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
          <mesh position={[0, 0, 6.2]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[1.1, 1.1, 6.0, 48, 1, true]} />
            <meshBasicMaterial color="#FFE08A" transparent opacity={0.1 * beam} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
        </>
      ) : null}
      <TextSprite text="IMAGE SENSOR" position={[0, -(rows * pitch) / 2 - 0.55, 0.2]} height={0.3} bg="#FFFFFF" />
    </group>
  );
};

const Bucket: React.FC<{ x: number; z: number; w: number; h: number; fill: number }> = ({ x, z, w, h, fill }) => (
  <group position={[x, 0, z]}>
    <mesh position={[0, 0.03, 0]}>
      <boxGeometry args={[w + 0.08, 0.06, w + 0.08]} />
      <meshStandardMaterial color="#2A2F3A" roughness={0.6} />
    </mesh>
    {fill > 0.005 ? (
      <mesh position={[0, 0.06 + (fill * h) / 2, 0]}>
        <boxGeometry args={[w - 0.06, fill * h, w - 0.06]} />
        <meshStandardMaterial color={CHARGE} emissive={CHARGE} emissiveIntensity={0.55} roughness={0.3} />
      </mesh>
    ) : null}
    <mesh position={[0, 0.06 + h / 2, 0]}>
      <boxGeometry args={[w, h, w]} />
      <meshStandardMaterial color="#CFE8FF" transparent opacity={0.22} roughness={0.05} depthWrite={false} />
    </mesh>
  </group>
);

const ChargeStage: React.FC<{ frame: number; start: number }> = ({ frame, start }) => {
  const levels = [0.9, 0.5, 0.2, 0.7, 1.0, 0.4, 0.3, 0.8, 0.6];
  const fillK = kf(frame, [
    [start + 15, 0],
    [start + 130, 1],
  ]);
  const H = 1.25;
  return (
    <group>
      <mesh position={[0, -0.02, 0]}>
        <cylinderGeometry args={[2.3, 2.3, 0.04, 64]} />
        <meshStandardMaterial color="#D6DEE8" roughness={0.9} />
      </mesh>
      {levels.map((lv, k) => {
        const x = ((k % 3) - 1) * 1.05;
        const z = (Math.floor(k / 3) - 1) * 1.05;
        const fill = lv * fillK;
        const photons = Math.round(lv * 4) + 1;
        return (
          <React.Fragment key={k}>
            <Bucket x={x} z={z} w={0.8} h={H} fill={fill} />
            {Array.from({ length: photons }, (_, p) => {
              const t = ((frame - start) / 22 + p / photons + rand(k * 7 + p)) % 1;
              const yTop = 2.3;
              const yBot = 0.1 + fill * H;
              const y = yTop - (yTop - yBot) * t;
              if (frame < start + 8 || frame > start + 150) return null;
              return (
                <mesh key={p} position={[x + (rand(k + p * 3) - 0.5) * 0.4, y, z + (rand(k * 2 + p) - 0.5) * 0.4]}>
                  <sphereGeometry args={[0.06, 12, 10]} />
                  <meshStandardMaterial color="#FFD23F" emissive="#FFD23F" emissiveIntensity={0.9} />
                </mesh>
              );
            })}
          </React.Fragment>
        );
      })}
      <TextSprite text="more light = more charge" position={[0, -0.25, 2.25]} height={0.3} bg="#FFFFFF" />
    </group>
  );
};

const NumbersStage: React.FC<{ frame: number; start: number }> = ({ frame, start }) => {
  const values = [34, 128, 255, 87, 200];
  const chipPos: [number, number, number] = [1.6, 0.55, 0];
  let inFlow = 0;
  const items = values.map((v, i) => {
    const x = -2.1 + i * 0.6;
    const appear = kf(frame, [
      [start + 18 + i * 7, 0],
      [start + 30 + i * 7, 1],
    ]);
    const fly = kf(frame, [
      [start + 64 + i * 18, 0],
      [start + 90 + i * 18, 1],
    ]);
    inFlow += fly > 0.05 && fly < 0.98 ? 1 : 0;
    const p0: [number, number, number] = [x, 1.35, 0];
    const p: [number, number, number] = [
      p0[0] + (chipPos[0] - p0[0]) * fly,
      p0[1] + (chipPos[1] - p0[1]) * fly + Math.sin(fly * Math.PI) * 0.6,
      p0[2] + (chipPos[2] - p0[2]) * fly + 0.3,
    ];
    return (
      <React.Fragment key={i}>
        <group position={[x, 0, 0]}>
          <Bucket x={0} z={0} w={0.42} h={0.95} fill={(v / 255) * 0.95} />
        </group>
        <TextSprite text={String(v)} position={p} height={0.36 * (1 - fly * 0.5)} opacity={appear * (1 - kf(fly, [[0.85, 0], [1, 1]]))} bg="#FFFFFF" />
      </React.Fragment>
    );
  });
  const glow = Math.min(0.6, inFlow * 0.25);
  return (
    <group>
      {items}
      <group position={chipPos}>
        <Chip label="ADC" glow={glow} />
      </group>
      <TextSprite text="charge → number" position={[0, -0.55, 0.4]} height={0.3} bg="#FFFFFF" />
    </group>
  );
};

const SdCard: React.FC = () => {
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    const w = 0.95;
    const h = 1.25;
    s.moveTo(-w / 2, -h / 2);
    s.lineTo(w / 2, -h / 2);
    s.lineTo(w / 2, h / 2 - 0.25);
    s.lineTo(w / 2 - 0.25, h / 2);
    s.lineTo(-w / 2, h / 2);
    s.lineTo(-w / 2, -h / 2);
    return new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2 });
  }, []);
  return (
    <group>
      <mesh geometry={geo}>
        <meshStandardMaterial color="#2F6FB3" roughness={0.45} />
      </mesh>
      {Array.from({ length: 6 }, (_, i) => (
        <mesh key={i} position={[-0.36 + i * 0.12, 0.47, 0.11]}>
          <boxGeometry args={[0.07, 0.2, 0.01]} />
          <meshStandardMaterial color={GOLD} metalness={0.6} roughness={0.35} />
        </mesh>
      ))}
      <TextSprite text="SD" position={[0, -0.12, 0.2]} height={0.4} pill={false} fg={INK} />
    </group>
  );
};

const FileStage: React.FC<{ frame: number; start: number; end: number }> = ({ frame, start, end }) => {
  const from: [number, number, number] = [-1.55, 0.45, 0];
  const to: [number, number, number] = [1.55, 0.35, 0];
  const flowOn = window01(frame, start + 15, end - 40, 10);
  const bits = Array.from({ length: 12 }, (_, i) => {
    const t = (((frame - start) / 60 + i / 12) % 1 + 1) % 1;
    const p: [number, number, number] = [
      from[0] + (to[0] - from[0]) * t,
      from[1] + (to[1] - from[1]) * t + Math.sin(t * Math.PI) * 0.75,
      0.3,
    ];
    const bit = rand(i * 5 + 1) > 0.5 ? "1" : "0";
    return <TextSprite key={i} text={bit} position={p} height={0.34} pill={false} fg={i % 2 ? ORANGE : INK} opacity={flowOn * Math.min(1, Math.sin(t * Math.PI) * 3)} />;
  });
  const file = kf(frame, [
    [start + 120, 0],
    [start + 140, 1],
  ]);
  return (
    <group>
      <group position={from}>
        <Chip label="CPU" glow={0.25 * flowOn} />
      </group>
      <TextSprite text="processor" position={[from[0], -0.5, 0.3]} height={0.26} bg="#FFFFFF" />
      <group position={to}>
        <SdCard />
      </group>
      {bits}
      <TextSprite text="IMG_0001.JPG" position={[to[0] - 0.2, -0.65, 0.5]} height={0.32 * (0.6 + 0.4 * file)} opacity={file} bg={ORANGE} fg="#FFFFFF" />
    </group>
  );
};

const BayerStage: React.FC<{ frame: number; start: number }> = ({ frame, start }) => {
  const cols = 8;
  const rows = 6;
  const pitch = 0.44;
  const R = "#E5484D";
  const G = "#30A46C";
  const B = "#3E63DD";
  const rise = kf(frame, [
    [start + 95, 0],
    [start + 135, 1],
  ]);
  const appear = (k: number) =>
    kf(frame, [
      [start + 10 + k * 0.9, 0],
      [start + 24 + k * 0.9, 1],
    ]);
  const tiles = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const color = r % 2 === 0 ? (c % 2 === 0 ? R : G) : c % 2 === 0 ? G : B;
      const green = color === G;
      const k = r * cols + c;
      const a = appear(k);
      tiles.push(
        <mesh key={k} position={[(c - (cols - 1) / 2) * pitch, ((rows - 1) / 2 - r) * pitch, 0.05 + (green ? rise * 0.45 : 0)]} scale={green ? [a, a, a] : [a * (1 - rise * 0.35), a * (1 - rise * 0.35), a]}>
          <boxGeometry args={[0.4, 0.4, 0.1]} />
          <meshStandardMaterial
            color={color}
            roughness={0.35}
            emissive={color}
            emissiveIntensity={green ? 0.15 + rise * 0.5 : 0.1 - rise * 0.1}
          />
        </mesh>,
      );
    }
  }
  return (
    <group>
      <mesh position={[0, 0, -0.04]}>
        <boxGeometry args={[cols * pitch + 0.25, rows * pitch + 0.25, 0.08]} />
        <meshStandardMaterial color="#1C2230" roughness={0.6} />
      </mesh>
      {tiles}
      <TextSprite text="R  G  G  B" position={[0, -(rows * pitch) / 2 - 0.45, 0.3]} height={0.28} bg="#FFFFFF" opacity={1 - rise} />
      <TextSprite text="50% GREEN" position={[0, -(rows * pitch) / 2 - 0.45, 0.6]} height={0.36} bg={G} fg="#FFFFFF" opacity={rise} />
    </group>
  );
};

export const CameraSensorScene: React.FC<{ segments: Segment[] }> = ({ segments }) => {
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
    [hook, [3.6, 1.8, 16.5]],
    [b1 - 14, [0.9, 0.5, 14.5]],
    [b1 + 24, [3.8, 2.0, 16.5]],
    [b2 - 20, [1.2, 0.7, 15.5]],
    [b2 + 22, [0, 7.2, 11.8]],
    [b3 - 14, [0.9, 6.6, 11.4]],
    [b3 + 22, [0, 1.4, 16.0]],
    [b4 - 14, [0.4, 1.2, 15.4]],
    [b4 + 22, [0, 1.1, 14.6]],
    [rev - 14, [0.4, 0.9, 14.0]],
    [rev + 24, [3.0, 2.6, 15.0]],
    [rev + 140, [0, 1.6, 14.2]],
    [out - 6, [0, 1.4, 14.0]],
    [out + 24, [2.6, 1.0, 15.5]],
    [end, [0.6, 0.6, 16.5]],
  ]);
  const look = kf3(frame, [
    [hook, [0.2, 0.1, 0]],
    [b1 + 24, [0, 0, 0.8]],
    [b2 - 20, [0, 0, 0.3]],
    [b2 + 22, [0, 0.2, 0]],
    [b3 + 22, [-0.2, 0.55, 0]],
    [b4 + 22, [0, 0.4, 0]],
    [rev + 24, [0, 0, 0]],
    [end, [0.2, 0.1, 0]],
  ]);
  aimCamera(camera, pos, look);

  const spin = -0.55 + 0.4 * Math.sin(frame / 50);

  return (
    <>
      <ambientLight intensity={0.75} />
      <hemisphereLight args={["#FFFFFF", "#B8C4D4", 0.55]} />
      <directionalLight position={[4, 6, 8]} intensity={1.35} />
      <directionalLight position={[-5, 3, -4]} intensity={0.45} />
      <GradientSky top="#F3F6FA" mid="#DCE5F0" bottom="#B9C8DA" />

      <Stage s={sA}>
        <group rotation={[0.12, spin, 0]} scale={0.9}>
          <CameraBody />
        </group>
      </Stage>
      <Stage s={sB}>
        <SensorStage frame={frame} start={b1} />
      </Stage>
      <Stage s={sC}>
        <ChargeStage frame={frame} start={b2} />
      </Stage>
      <Stage s={sD}>
        <NumbersStage frame={frame} start={b3} />
      </Stage>
      <Stage s={sE}>
        <FileStage frame={frame} start={b4} end={rev} />
      </Stage>
      <Stage s={sF}>
        <BayerStage frame={frame} start={rev} />
      </Stage>
    </>
  );
};
