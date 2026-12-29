// 3D scene for "a car engine with no pistons" (EP.32, Wankel rotary engine).
// The housing is a true epitrochoid and the rotor apexes ride exactly on it: rotor angle α, rotor centre
// at e·(cos3α, sin3α), so the eccentric (output) shaft turns 3× per rotor turn.
// Stages: crossed-out piston + spinning rotary → rotor/housing → four strokes per face → 3 power pulses
// per rotor turn → shaft spins 3× → Le Mans 1991 winner → finale.
import React, { useEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import type { Segment } from "../timing";
import { aimCamera, ease, GradientSky, INK, kf, kf3, ORANGE, rand, TextSprite, window01 } from "./kit";

const R = 1.6; // generating radius (rotor apex radius)
const E = 0.26; // eccentricity
const D = 1.2; // flank bulge control distance
const TAU = Math.PI * 2;

const STEEL = "#C5CAD3";
const ROTOR = "#8592AB";
const GOLD = "#E0B44A";
const C_INTAKE = "#4FA8FF";
const C_SQUEEZE = "#9B7BFF";
const C_POWER = "#FF7A1A";
const C_EXHAUST = "#8E949E";

const Stage: React.FC<{ s: number; children: React.ReactNode }> = ({ s, children }) => {
  if (s <= 0.001) return null;
  const k = ease(s);
  return <group scale={[k, k, k]}>{children}</group>;
};

/** Piecewise-linear (constant speed between keys). */
const lin = (f: number, keys: [number, number][]) => {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [fa, va] = keys[i];
    const [fb, vb] = keys[i + 1];
    if (f <= fb) return va + ((vb - va) * (f - fa)) / (fb - fa);
  }
  return keys[keys.length - 1][1];
};

const housingPt = (t: number) => new THREE.Vector2(E * Math.cos(3 * t) + R * Math.cos(t), E * Math.sin(3 * t) + R * Math.sin(t));

/** Point on rotor flank k (s: 0 → apex k, 1 → apex k+1) in rotor-local coordinates. */
const flankLocal = (k: number, s: number) => {
  const a0 = (TAU * k) / 3;
  const a1 = (TAU * (k + 1)) / 3;
  const am = a0 + Math.PI / 3;
  const A = new THREE.Vector2(R * Math.cos(a0), R * Math.sin(a0));
  const B = new THREE.Vector2(R * Math.cos(a1), R * Math.sin(a1));
  const C = new THREE.Vector2(D * Math.cos(am), D * Math.sin(am));
  const u = 1 - s;
  return new THREE.Vector2(u * u * A.x + 2 * u * s * C.x + s * s * B.x, u * u * A.y + 2 * u * s * C.y + s * s * B.y);
};
const toWorld = (p: THREE.Vector2, alpha: number) => {
  const c = Math.cos(alpha);
  const sn = Math.sin(alpha);
  return new THREE.Vector2(E * Math.cos(3 * alpha) + p.x * c - p.y * sn, E * Math.sin(3 * alpha) + p.x * sn + p.y * c);
};

/** Stroke colour by the chamber's position around the housing (rotor turns anticlockwise). */
const phaseOf = (psi: number) => {
  const deg = ((((psi * 180) / Math.PI) % 360) + 360) % 360;
  if (deg >= 90 && deg < 180) return { c: C_INTAKE, flash: 0 };
  if (deg >= 180 && deg < 270) return { c: C_SQUEEZE, flash: 0 };
  if (deg >= 270) return { c: C_POWER, flash: Math.max(0, 1 - (deg - 270) / 45) };
  return { c: C_EXHAUST, flash: 0 };
};
const chamberAngle = (alpha: number, k: number) => alpha + (TAU * k) / 3 + Math.PI / 3;

const useHousingGeo = () =>
  useMemo(() => {
    const outer = new THREE.Shape();
    const w = 2.25;
    const h = 1.95;
    const r = 0.6;
    outer.moveTo(-w + r, -h);
    outer.lineTo(w - r, -h);
    outer.quadraticCurveTo(w, -h, w, -h + r);
    outer.lineTo(w, h - r);
    outer.quadraticCurveTo(w, h, w - r, h);
    outer.lineTo(-w + r, h);
    outer.quadraticCurveTo(-w, h, -w, h - r);
    outer.lineTo(-w, -h + r);
    outer.quadraticCurveTo(-w, -h, -w + r, -h);
    const hole = new THREE.Path();
    for (let i = 0; i <= 180; i++) {
      const p = housingPt((-i / 180) * TAU);
      if (i === 0) hole.moveTo(p.x, p.y);
      else hole.lineTo(p.x, p.y);
    }
    outer.holes.push(hole);
    const g = new THREE.ExtrudeGeometry(outer, { depth: 0.7, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2, curveSegments: 12 });
    g.translate(0, 0, -0.35);
    return g;
  }, []);

const useRotorGeo = () =>
  useMemo(() => {
    const s = new THREE.Shape();
    for (let k = 0; k < 3; k++) {
      for (let i = 0; i <= 24; i++) {
        const p = flankLocal(k, i / 24);
        if (k === 0 && i === 0) s.moveTo(p.x, p.y);
        else s.lineTo(p.x, p.y);
      }
    }
    const hole = new THREE.Path();
    hole.absarc(0, 0, 0.62, 0, TAU, true);
    s.holes.push(hole);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 });
    g.translate(0, 0, -0.25);
    return g;
  }, []);

const Chamber: React.FC<{ alpha: number; k: number; opacity: number }> = ({ alpha, k, opacity }) => {
  const geo = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    const t0 = alpha + (TAU * k) / 3;
    for (let i = 0; i <= 30; i++) pts.push(housingPt(t0 + ((TAU / 3) * i) / 30));
    for (let i = 30; i >= 0; i--) pts.push(toWorld(flankLocal(k, i / 30), alpha));
    return new THREE.ShapeGeometry(new THREE.Shape(pts));
  }, [alpha, k]);
  useEffect(() => () => geo.dispose(), [geo]);
  const ph = phaseOf(chamberAngle(alpha, k));
  const col = new THREE.Color(ph.c).lerp(new THREE.Color("#FFF2A8"), ph.flash * 0.7);
  return (
    <mesh geometry={geo} position={[0, 0, 0.12]}>
      <meshBasicMaterial color={col} transparent opacity={opacity * 0.9} depthWrite={false} side={THREE.DoubleSide} />
    </mesh>
  );
};

/** The engine, drawn in its own XY plane (face towards +z). */
const Engine: React.FC<{ alpha: number; chambers: number; shaftOut: number; spark: number; marker: number }> = ({ alpha, chambers, shaftOut, spark, marker }) => {
  const housing = useHousingGeo();
  const rotor = useRotorGeo();
  const cx = E * Math.cos(3 * alpha);
  const cy = E * Math.sin(3 * alpha);
  const shaftA = 3 * alpha;
  return (
    <group>
      {/* back plate */}
      <mesh position={[0, 0, -0.42]}>
        <boxGeometry args={[4.6, 4.0, 0.12]} />
        <meshStandardMaterial color="#9AA1AE" roughness={0.5} />
      </mesh>
      <mesh geometry={housing}>
        <meshStandardMaterial color={STEEL} roughness={0.42} metalness={0.15} />
      </mesh>
      {/* chambers */}
      {chambers > 0.01 ? [0, 1, 2].map((k) => <Chamber key={k} alpha={alpha} k={k} opacity={chambers} />) : null}
      {/* ports and spark plugs */}
      <mesh position={[-1.05, 1.62, 0.37]}>
        <boxGeometry args={[0.55, 0.22, 0.05]} />
        <meshStandardMaterial color={C_INTAKE} roughness={0.5} />
      </mesh>
      <mesh position={[1.05, 1.62, 0.37]}>
        <boxGeometry args={[0.55, 0.22, 0.05]} />
        <meshStandardMaterial color={C_EXHAUST} roughness={0.5} />
      </mesh>
      {[-0.32, 0.32].map((x) => (
        <group key={x} position={[x, -2.05, 0]}>
          <mesh position={[0, -0.12, 0]}>
            <cylinderGeometry args={[0.09, 0.09, 0.35, 12]} />
            <meshStandardMaterial color="#F4F1EA" roughness={0.4} />
          </mesh>
          <mesh position={[0, -0.36, 0]}>
            <cylinderGeometry args={[0.05, 0.05, 0.16, 8]} />
            <meshStandardMaterial color="#555B66" />
          </mesh>
        </group>
      ))}
      {spark > 0.02 ? (
        <group position={[0, -1.3, 0.2]}>
          <mesh>
            <sphereGeometry args={[0.18 + 0.12 * spark, 14, 12]} />
            <meshBasicMaterial color="#FFF2A8" transparent opacity={spark} depthWrite={false} />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.45 * spark + 0.1, 14, 12]} />
            <meshBasicMaterial color={C_POWER} transparent opacity={spark * 0.35} depthWrite={false} />
          </mesh>
        </group>
      ) : null}
      {/* stationary gear on the housing centre */}
      <mesh position={[0, 0, 0.3]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.3, 0.3, 0.08, 24]} />
        <meshStandardMaterial color={GOLD} roughness={0.35} metalness={0.3} />
      </mesh>
      {/* rotor */}
      <group position={[cx, cy, 0]} rotation={[0, 0, alpha]}>
        <mesh geometry={rotor}>
          <meshStandardMaterial color={ROTOR} roughness={0.38} metalness={0.15} />
        </mesh>
        {[0, 1, 2].map((k) => (
          <mesh key={k} position={[R * 0.985 * Math.cos((TAU * k) / 3), R * 0.985 * Math.sin((TAU * k) / 3), 0]} rotation={[0, 0, (TAU * k) / 3]}>
            <boxGeometry args={[0.06, 0.12, 0.56]} />
            <meshStandardMaterial color={k === 0 && marker > 0 ? "#FF3B3B" : ORANGE} roughness={0.4} emissive={k === 0 && marker > 0 ? "#FF3B3B" : "#000000"} emissiveIntensity={marker * 0.6} />
          </mesh>
        ))}
        {marker > 0.01 ? (
          <mesh position={[R * 0.72, 0, 0.3]}>
            <sphereGeometry args={[0.12 * marker, 14, 12]} />
            <meshStandardMaterial color="#FF3B3B" emissive="#FF3B3B" emissiveIntensity={0.5} />
          </mesh>
        ) : null}
        {/* internal ring gear */}
        <mesh position={[0, 0, 0.27]}>
          <ringGeometry args={[0.46, 0.62, 40]} />
          <meshStandardMaterial color={GOLD} roughness={0.35} metalness={0.3} side={THREE.DoubleSide} />
        </mesh>
      </group>
      {/* eccentric lobe on the shaft (moves with the rotor centre) */}
      <mesh position={[cx, cy, 0.22]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.44, 0.44, 0.1, 28]} />
        <meshStandardMaterial color="#5B6577" roughness={0.4} />
      </mesh>
      {/* output shaft + pointer disc */}
      <group rotation={[0, 0, shaftA]}>
        <mesh position={[0, 0, 0.35 + 0.8 * shaftOut]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.13, 0.13, 0.7 + 1.6 * shaftOut, 16]} />
          <meshStandardMaterial color="#6E7787" roughness={0.35} metalness={0.3} />
        </mesh>
        {shaftOut > 0.02 ? (
          <group position={[0, 0, 0.35 + 1.6 * shaftOut]} scale={[shaftOut, shaftOut, shaftOut]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.75, 0.75, 0.1, 32]} />
              <meshStandardMaterial color="#F4F1EA" roughness={0.5} />
            </mesh>
            <mesh position={[0.42, 0, 0.07]}>
              <boxGeometry args={[0.7, 0.16, 0.05]} />
              <meshStandardMaterial color="#FF3B3B" />
            </mesh>
          </group>
        ) : null}
      </group>
    </group>
  );
};

const Piston: React.FC<{ x: number; frame: number }> = ({ x, frame }) => {
  const y = 0.15 * Math.sin(frame / 4);
  return (
    <group>
      <group position={[0, y, 0]}>
        <mesh position={[0, 0.5, 0]}>
          <cylinderGeometry args={[0.45, 0.45, 0.55, 28]} />
          <meshStandardMaterial color="#5E6676" roughness={0.4} metalness={0.15} />
        </mesh>
        {[0.62, 0.5].map((yy) => (
          <mesh key={yy} position={[0, yy, 0]}>
            <torusGeometry args={[0.452, 0.02, 6, 28]} />
            <meshStandardMaterial color="#555B66" />
          </mesh>
        ))}
        <mesh position={[0, -0.15, 0]}>
          <boxGeometry args={[0.16, 0.9, 0.12]} />
          <meshStandardMaterial color="#8D96A8" roughness={0.4} />
        </mesh>
      </group>
      {[1, -1].map((s) => (
        <mesh key={s} position={[0, 0.25, 0.6]} rotation={[0, 0, s * 0.78]} scale={[x, 1, 1]}>
          <boxGeometry args={[1.6, 0.2, 0.12]} />
          <meshStandardMaterial color="#FF3B3B" roughness={0.5} />
        </mesh>
      ))}
    </group>
  );
};

const checkerTex = (() => {
  let t: THREE.CanvasTexture | null = null;
  return () => {
    if (t) return t;
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 192;
    const g = c.getContext("2d")!;
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 6; j++) {
        g.fillStyle = (i + j) % 2 ? "#111" : "#FFF";
        g.fillRect(i * 32, j * 32, 32, 32);
      }
    t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
})();

const RaceCar: React.FC<{ frame: number }> = ({ frame }) => {
  const wheel = (x: number, z: number) => (
    <group key={`${x}${z}`} position={[x, 0.33, z]} rotation={[0, 0, -frame * 0.3]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.33, 0.33, 0.28, 24]} />
        <meshStandardMaterial color="#1D1F24" roughness={0.8} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, z > 0 ? 0.15 : -0.15]}>
        <cylinderGeometry args={[0.18, 0.18, 0.02, 16]} />
        <meshStandardMaterial color="#C9CED8" />
      </mesh>
      <mesh position={[0.24, 0, z > 0 ? 0.16 : -0.16]}>
        <boxGeometry args={[0.1, 0.05, 0.02]} />
        <meshStandardMaterial color="#C9CED8" />
      </mesh>
    </group>
  );
  return (
    <group>
      <mesh position={[0, 0.55, 0]}>
        <boxGeometry args={[3.4, 0.42, 1.55]} />
        <meshStandardMaterial color={ORANGE} roughness={0.35} />
      </mesh>
      {/* sloped nose */}
      <mesh position={[1.95, 0.5, 0]} rotation={[0, 0, -0.35]}>
        <boxGeometry args={[0.7, 0.24, 1.5]} />
        <meshStandardMaterial color={ORANGE} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.77, 0]}>
        <boxGeometry args={[3.42, 0.03, 0.34]} />
        <meshStandardMaterial color="#FFFFFF" />
      </mesh>
      <mesh position={[0.15, 0.85, 0]} scale={[1.1, 0.45, 0.55]}>
        <sphereGeometry args={[0.7, 24, 16]} />
        <meshStandardMaterial color="#2A3D55" roughness={0.1} metalness={0.3} />
      </mesh>
      {/* rear wing */}
      {[-0.6, 0.6].map((z) => (
        <mesh key={z} position={[-1.55, 0.95, z]}>
          <boxGeometry args={[0.08, 0.5, 0.06]} />
          <meshStandardMaterial color="#1D1F24" />
        </mesh>
      ))}
      <mesh position={[-1.6, 1.22, 0]}>
        <boxGeometry args={[0.5, 0.06, 1.7]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.4} />
      </mesh>
      {wheel(1.2, 0.78)}
      {wheel(1.2, -0.78)}
      {wheel(-1.15, 0.78)}
      {wheel(-1.15, -0.78)}
    </group>
  );
};

const Trophy: React.FC = () => (
  <group>
    <mesh position={[0, 0.15, 0]}>
      <boxGeometry args={[0.7, 0.3, 0.7]} />
      <meshStandardMaterial color="#3B2A22" roughness={0.6} />
    </mesh>
    <mesh position={[0, 0.55, 0]}>
      <cylinderGeometry args={[0.08, 0.16, 0.5, 16]} />
      <meshStandardMaterial color={GOLD} roughness={0.25} metalness={0.5} />
    </mesh>
    <mesh position={[0, 1.05, 0]}>
      <sphereGeometry args={[0.42, 28, 20, 0, TAU, Math.PI / 2, Math.PI / 2]} />
      <meshStandardMaterial color={GOLD} roughness={0.25} metalness={0.5} side={THREE.DoubleSide} />
    </mesh>
    <mesh position={[0, 1.05, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.42, 0.035, 8, 32]} />
      <meshStandardMaterial color={GOLD} roughness={0.25} metalness={0.5} />
    </mesh>
    {[-1, 1].map((s) => (
      <mesh key={s} position={[s * 0.5, 0.9, 0]} rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[0.14, 0.03, 8, 16, Math.PI]} />
        <meshStandardMaterial color={GOLD} roughness={0.25} metalness={0.5} />
      </mesh>
    ))}
  </group>
);

const WinStage: React.FC<{ frame: number; start: number }> = ({ frame, start }) => {
  const drive = kf(frame, [[start + 4, -7], [start + 40, 0]]);
  const tagA = kf(frame, [[start + 30, 0], [start + 44, 1]]);
  const tagB = kf(frame, [[start + 95, 0], [start + 108, 1]]);
  const wave = Math.sin(frame / 6) * 0.25;
  return (
    <group>
      <mesh position={[0, -0.04, 0]}>
        <boxGeometry args={[16, 0.08, 4.5]} />
        <meshStandardMaterial color="#4A4F5A" roughness={0.9} />
      </mesh>
      {Array.from({ length: 8 }, (_, i) => (
        <mesh key={i} position={[-7 + i * 2, 0.01, 1.9]}>
          <boxGeometry args={[1, 0.01, 0.12]} />
          <meshStandardMaterial color="#FFFFFF" />
        </mesh>
      ))}
      <group position={[drive - 0.6, 0, 0.1]} scale={[0.8, 0.8, 0.8]}>
        <RaceCar frame={frame - start < 40 ? frame : start + 40} />
      </group>
      <group position={[1.85, 0, 1.0]} scale={[1.05, 1.05, 1.05]}>
        <Trophy />
      </group>
      <group position={[-1.9, 0, -1.2]}>
        <mesh position={[0, 1.4, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 2.8, 8]} />
          <meshStandardMaterial color="#C9CED8" />
        </mesh>
        <mesh position={[0.62, 2.4, 0]} rotation={[0, wave, 0]}>
          <planeGeometry args={[1.2, 0.85, 8, 4]} />
          <meshStandardMaterial map={checkerTex()} side={THREE.DoubleSide} roughness={0.8} />
        </mesh>
      </group>
      {Array.from({ length: 30 }, (_, i) => {
        const t = frame - start - 40 - (i % 10) * 3;
        if (t < 0) return null;
        const y = 4.2 - ((t * (0.03 + rand(i) * 0.03)) % 4.5);
        return (
          <mesh key={i} position={[(rand(i + 3) - 0.5) * 6, y, (rand(i + 9) - 0.5) * 2]} rotation={[t * 0.1, t * 0.07, 0]}>
            <boxGeometry args={[0.1, 0.06, 0.01]} />
            <meshStandardMaterial color={[ORANGE, "#4FA8FF", "#FFD24A", "#3DDC84"][i % 4]} />
          </mesh>
        );
      })}
      <TextSprite text="Le Mans 1991" position={[0, -0.55, 2.2]} height={0.46} bg={ORANGE} fg="#FFFFFF" opacity={tagA} />
      <TextSprite text="only rotary winner!" position={[0, -1.15, 2.2]} height={0.36} opacity={tagB} />
    </group>
  );
};

export const RotaryScene: React.FC<{ segments: Segment[] }> = ({ segments }) => {
  const frame = useCurrentFrame();
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const [hook, b1, b2, b3, b4, rev, out] = segments.map((x) => x.from);
  const end = out + segments[segments.length - 1].duration;

  const sEng = Math.max(window01(frame, -20, rev + 10), window01(frame, out - 14, end + 30));
  const sPiston = window01(frame, -20, b1 + 10);
  const sWin = window01(frame, rev - 6, out + 10);

  // rotor angle (anticlockwise), constant speed between keys
  const a3 = b3 + 4;
  const a4 = b4 + 10;
  const alpha = lin(frame, [
    [0, 0],
    [b1, TAU * 1.1],
    [b2, TAU * 1.6],
    [a3, TAU * 2.4],
    [a3 + 100, TAU * 3.4],
    [a4, TAU * 3.47],
    [a4 + 110, TAU * 4.47],
    [end, TAU * 5.4],
  ]);

  // power pulses: chamber k crosses the spark plug (270°)
  const crossings = (a: number) => [0, 1, 2].reduce((n, k) => n + Math.floor((chamberAngle(a, k) - 1.5 * Math.PI) / TAU), 0);
  const pulses = frame < a3 ? 0 : Math.min(3, crossings(Math.min(alpha, TAU * 3.4)) - crossings(TAU * 2.4 + 1e-6));
  const spark = Math.max(...[0, 1, 2].map((k) => phaseOf(chamberAngle(alpha, k)).flash));
  const rotorTurns = frame < a4 ? 0 : Math.min(1, Math.floor((alpha - TAU * 3.47 + 1e-6) / TAU));
  const shaftTurns = frame < a4 ? 0 : Math.min(3, Math.floor((3 * (alpha - TAU * 3.47) + 1e-6) / TAU));

  const chambers = window01(frame, b2 + 4, b4 - 2, 14);
  const shaftOut = window01(frame, b4 + 2, rev + 4, 16);
  const marker = window01(frame, b4 + 2, rev + 4, 12);

  const rot = kf3(frame, [
    [hook, [-0.25, 0.42, 0]],
    [b1 - 4, [-0.2, 0.38, 0]],
    [b1 + 26, [0, 0, 0]],
    [b4, [0, 0, 0]],
    [b4 + 24, [-0.22, -0.62, 0]],
    [out - 4, [-0.22, -0.62, 0]],
    [out + 22, [-0.25, 0.5, 0]],
    [end, [-0.25, 0.55, 0]],
  ]);
  const eng = kf3(frame, [
    [hook, [0.35, 2.3, 0]],
    [b1, [0.2, 2.3, 0]],
    [b1 + 26, [0, 2.3, 0]],
    [b4 + 24, [0.3, 2.3, 0]],
    [out - 4, [0.3, 2.3, 0]],
    [out + 22, [0, 2.3, 0]],
  ]);

  const pos = kf3(frame, [
    [hook, [0.3, 2.6, 17.8]],
    [b1 - 8, [0.2, 2.6, 17.4]],
    [b1 + 26, [0, 2.4, 17.2]],
    [b2 + 20, [0, 2.4, 17.0]],
    [b3, [0, 2.4, 16.8]],
    [b4, [0, 2.4, 16.8]],
    [b4 + 24, [1.0, 2.8, 17.4]],
    [rev - 10, [1.0, 2.8, 17.4]],
    [rev + 24, [1.5, 2.6, 13.4]],
    [out - 6, [0.6, 2.4, 13.0]],
    [out + 22, [0.4, 2.6, 17.8]],
    [end, [0.2, 2.6, 18.2]],
  ]);
  const look = kf3(frame, [
    [hook, [0, 2.35, 0]],
    [b1 + 26, [0, 2.4, 0]],
    [b4, [0, 2.4, 0]],
    [b4 + 24, [0.2, 2.4, 0.4]],
    [rev - 10, [0.2, 2.4, 0.4]],
    [rev + 24, [0, 1.0, 0]],
    [out - 6, [0, 1.0, 0]],
    [out + 22, [0, 2.35, 0]],
    [end, [0, 2.35, 0]],
  ]);
  aimCamera(camera, pos, look);

  // b2: the four strokes, lit one after another
  const strokes: [string, string, string][] = [
    ["suck", C_INTAKE, "#FFFFFF"],
    ["squeeze", C_SQUEEZE, "#FFFFFF"],
    ["bang!", C_POWER, "#FFFFFF"],
    ["blow out", C_EXHAUST, "#FFFFFF"],
  ];
  const span = b3 - b2 - 30;

  return (
    <>
      <ambientLight intensity={0.8} />
      <hemisphereLight args={["#FFFFFF", "#CFC4B8", 0.5]} />
      <directionalLight position={[4, 6, 8]} intensity={1.3} />
      <directionalLight position={[-5, 3, -4]} intensity={0.45} />
      <GradientSky top="#FFE9D6" mid="#FFF6EE" bottom="#EADFD4" />

      <Stage s={sEng}>
        <group position={eng} rotation={rot}>
          <Engine alpha={alpha} chambers={chambers} shaftOut={shaftOut} spark={frame >= b2 && frame < b4 ? spark : 0} marker={marker} />
        </group>
        {/* labels */}
        <TextSprite text="no pistons!" position={[0, 0.8, 2.0]} height={0.5} bg={ORANGE} fg="#FFFFFF" opacity={window01(frame, hook + 20, b1 - 2, 10)} />
        <TextSprite text="rotor" position={[-1.0, 0.8, 2.0]} height={0.42} bg={ORANGE} fg="#FFFFFF" opacity={window01(frame, b1 + 40, b2 - 2, 10)} />
        <TextSprite text="housing" position={[1.05, 0.8, 2.0]} height={0.42} opacity={window01(frame, b1 + 70, b2 - 2, 10)} />
        {strokes.map(([t, bg, fg], i) => {
          const from = b2 + 18 + (i * span) / 4;
          const on = kf(frame, [[from, 0], [from + 10, 1]]);
          const x = i % 2 === 0 ? -1.05 : 1.05;
          const y = i < 2 ? 0.95 : 0.4;
          return <TextSprite key={t} text={`${i + 1} ${t}`} position={[x, y, 2.0]} height={0.38} bg={bg} fg={fg} opacity={window01(frame, b2 + 10, b3 - 2, 10) * (0.35 + 0.65 * on)} />;
        })}
        <TextSprite text={`power pulses: ${pulses}`} position={[0, 0.8, 2.0]} height={0.48} bg={pulses === 3 ? ORANGE : "#FFFFFF"} fg={pulses === 3 ? "#FFFFFF" : INK} opacity={window01(frame, b3 + 2, b4 - 2, 8)} />
        <TextSprite text={`rotor: ${rotorTurns} turn`} position={[-1.05, 0.8, 2.0]} height={0.36} opacity={window01(frame, b4 + 8, rev - 2, 8)} />
        <TextSprite text={`shaft: ${shaftTurns} turns`} position={[1.1, 0.8, 2.0]} height={0.36} bg={shaftTurns === 3 ? ORANGE : "#FFFFFF"} fg={shaftTurns === 3 ? "#FFFFFF" : INK} opacity={window01(frame, b4 + 8, rev - 2, 8)} />
      </Stage>

      <Stage s={sPiston}>
        <group position={[1.85, 1.25, 2.6]} scale={[0.8, 0.8, 0.8]}>
          <Piston x={kf(frame, [[hook + 25, 0], [hook + 40, 1]])} frame={frame} />
        </group>
      </Stage>

      <Stage s={sWin}>
        <WinStage frame={frame} start={rev} />
      </Stage>
    </>
  );
};
