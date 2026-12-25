// 3D scene for "where did Santa Claus come from?" (EP.28).
// Stages: Santa waving in the snow → Saint Nicholas the bishop → Sinterklaas → Santa Claus name →
// sleigh with eight reindeer → red suit timeline → the misprinted phone number and the radar.
import React from "react";
import { useThree } from "@react-three/fiber";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import type { Segment } from "../timing";
import { aimCamera, ease, GradientSky, INK, kf, kf3, ORANGE, rand, TextSprite, window01 } from "./kit";

const RED = "#D62F2F";
const WHITE = "#F7F7F4";
const SKIN = "#F2C7A5";
const GOLD = "#E2B33C";
const GREEN = "#2E8B57";

const Stage: React.FC<{ s: number; children: React.ReactNode }> = ({ s, children }) => {
  if (s <= 0.001) return null;
  const k = ease(s);
  return <group scale={[k, k, k]}>{children}</group>;
};

const Mat: React.FC<{ c: string; r?: number; m?: number; e?: number }> = ({ c, r = 0.6, m = 0, e = 0 }) => (
  <meshStandardMaterial color={c} roughness={r} metalness={m} emissive={c} emissiveIntensity={e} />
);

/** An original, toy-like Santa (or, with bishop=true, Saint Nicholas in robes and mitre). */
const Santa: React.FC<{ wave: number; bishop?: boolean }> = ({ wave, bishop }) => {
  return (
    <group>
      {bishop ? (
        <>
          {/* long robe */}
          <mesh position={[0, 0.95, 0]}>
            <cylinderGeometry args={[0.55, 0.85, 1.9, 32]} />
            <Mat c={RED} />
          </mesh>
          {/* gold stole */}
          {[-0.2, 0.2].map((x) => (
            <mesh key={x} position={[x, 1.05, 0.62]} rotation={[-0.13, 0, 0]}>
              <boxGeometry args={[0.14, 1.6, 0.04]} />
              <Mat c={GOLD} m={0.5} r={0.35} />
            </mesh>
          ))}
          {/* white under-robe hem */}
          <mesh position={[0, 0.06, 0]}>
            <cylinderGeometry args={[0.88, 0.9, 0.12, 32]} />
            <Mat c={WHITE} />
          </mesh>
        </>
      ) : (
        <>
          {/* boots */}
          {[-0.28, 0.28].map((x) => (
            <mesh key={x} position={[x, 0.14, 0.08]}>
              <boxGeometry args={[0.36, 0.28, 0.55]} />
              <Mat c="#1B1B1E" r={0.4} />
            </mesh>
          ))}
          {/* trousers */}
          {[-0.26, 0.26].map((x) => (
            <mesh key={x} position={[x, 0.45, 0]}>
              <cylinderGeometry args={[0.2, 0.2, 0.4, 16]} />
              <Mat c={RED} />
            </mesh>
          ))}
          {/* coat */}
          <mesh position={[0, 1.2, 0]}>
            <cylinderGeometry args={[0.55, 0.8, 1.2, 32]} />
            <Mat c={RED} />
          </mesh>
          <mesh position={[0, 0.62, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.8, 0.1, 12, 40]} />
            <Mat c={WHITE} r={0.9} />
          </mesh>
          <mesh position={[0, 1.08, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.7, 0.07, 10, 40]} />
            <Mat c="#1B1B1E" r={0.4} />
          </mesh>
          <mesh position={[0, 1.08, 0.74]}>
            <boxGeometry args={[0.28, 0.22, 0.06]} />
            <Mat c={GOLD} m={0.6} r={0.3} />
          </mesh>
          <mesh position={[0, 1.2, 0.6]} rotation={[-0.15, 0, 0]}>
            <boxGeometry args={[0.14, 1.1, 0.04]} />
            <Mat c={WHITE} r={0.9} />
          </mesh>
        </>
      )}
      {/* arms: left rests, right waves */}
      <group position={[-0.6, 1.6, 0]} rotation={[0, 0, -0.35]}>
        <mesh position={[0, -0.35, 0]}>
          <cylinderGeometry args={[0.13, 0.15, 0.7, 12]} />
          <Mat c={RED} />
        </mesh>
        <mesh position={[0, -0.75, 0]}>
          <sphereGeometry args={[0.14, 12, 10]} />
          <Mat c={bishop ? SKIN : "#1B1B1E"} />
        </mesh>
      </group>
      <group position={[0.6, 1.6, 0]} rotation={[0, 0, bishop ? 0.35 : 2.4 + 0.35 * Math.sin(wave)]}>
        <mesh position={[0, -0.35, 0]}>
          <cylinderGeometry args={[0.13, 0.15, 0.7, 12]} />
          <Mat c={RED} />
        </mesh>
        <mesh position={[0, -0.75, 0]}>
          <sphereGeometry args={[0.14, 12, 10]} />
          <Mat c={bishop ? SKIN : "#1B1B1E"} />
        </mesh>
      </group>
      {/* head */}
      <mesh position={[0, 2.12, 0]}>
        <sphereGeometry args={[0.4, 32, 24]} />
        <Mat c={SKIN} />
      </mesh>
      {[-0.13, 0.13].map((x) => (
        <mesh key={x} position={[x, 2.2, 0.36]}>
          <sphereGeometry args={[0.04, 10, 8]} />
          <Mat c="#1B1B1E" />
        </mesh>
      ))}
      <mesh position={[0, 2.1, 0.4]}>
        <sphereGeometry args={[0.07, 12, 10]} />
        <Mat c="#E88B7A" />
      </mesh>
      {/* beard + moustache */}
      <mesh position={[0, 1.85, 0.2]} scale={[1, 1.15, 0.7]}>
        <sphereGeometry args={[0.38, 24, 18]} />
        <Mat c={WHITE} r={0.95} />
      </mesh>
      <mesh position={[0, 2.03, 0.38]} scale={[1.6, 0.55, 0.7]}>
        <sphereGeometry args={[0.1, 12, 10]} />
        <Mat c={WHITE} r={0.95} />
      </mesh>
      {bishop ? (
        <group position={[0, 2.5, 0]}>
          {/* mitre */}
          <mesh position={[0, 0.32, 0]} rotation={[0, Math.PI / 4, 0]} scale={[1, 1, 0.55]}>
            <cylinderGeometry args={[0.12, 0.38, 0.75, 4]} />
            <Mat c={WHITE} />
          </mesh>
          <mesh position={[0, 0.32, 0.12]} scale={[1, 1, 1]}>
            <boxGeometry args={[0.1, 0.7, 0.04]} />
            <Mat c={GOLD} m={0.5} r={0.35} />
          </mesh>
          <mesh position={[0, 0.0, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.37, 0.05, 10, 32]} />
            <Mat c={GOLD} m={0.5} r={0.35} />
          </mesh>
        </group>
      ) : (
        <group position={[0, 2.42, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.38, 0.09, 12, 32]} />
            <Mat c={WHITE} r={0.95} />
          </mesh>
          <mesh position={[0.12, 0.38, -0.05]} rotation={[0, 0, -0.45]}>
            <coneGeometry args={[0.38, 0.85, 24]} />
            <Mat c={RED} />
          </mesh>
          <mesh position={[0.42, 0.7, -0.08]}>
            <sphereGeometry args={[0.12, 14, 12]} />
            <Mat c={WHITE} r={0.95} />
          </mesh>
        </group>
      )}
      {bishop ? (
        // crozier (staff)
        <group position={[1.05, 0, 0.2]}>
          <mesh position={[0, 1.5, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 3.0, 10]} />
            <Mat c={GOLD} m={0.6} r={0.3} />
          </mesh>
          <mesh position={[-0.18, 3.0, 0]} rotation={[0, 0, 0]}>
            <torusGeometry args={[0.18, 0.04, 8, 24, Math.PI * 1.3]} />
            <Mat c={GOLD} m={0.6} r={0.3} />
          </mesh>
        </group>
      ) : null}
    </group>
  );
};

const Tree: React.FC = () => (
  <group>
    <mesh position={[0, 0.25, 0]}>
      <cylinderGeometry args={[0.12, 0.15, 0.5, 10]} />
      <Mat c="#6B4226" />
    </mesh>
    {[
      [0.9, 1.0, 0.85],
      [0.72, 0.9, 1.45],
      [0.52, 0.8, 1.98],
    ].map(([r, h, y], i) => (
      <mesh key={i} position={[0, y, 0]}>
        <coneGeometry args={[r, h, 20]} />
        <Mat c={GREEN} />
      </mesh>
    ))}
    <mesh position={[0, 2.5, 0]}>
      <octahedronGeometry args={[0.14, 0]} />
      <Mat c={GOLD} e={0.5} />
    </mesh>
    {Array.from({ length: 9 }, (_, i) => {
      const a = i * 2.1;
      const y = 0.7 + (i % 3) * 0.5;
      const r = 0.8 - (i % 3) * 0.2;
      return (
        <mesh key={i} position={[Math.cos(a) * r * 0.85, y, Math.sin(a) * r * 0.85]}>
          <sphereGeometry args={[0.07, 10, 8]} />
          <Mat c={i % 2 ? RED : GOLD} e={0.25} />
        </mesh>
      );
    })}
  </group>
);

const Gift: React.FC<{ c: string; s?: number }> = ({ c, s = 0.5 }) => (
  <group>
    <mesh position={[0, s / 2, 0]}>
      <boxGeometry args={[s, s, s]} />
      <Mat c={c} />
    </mesh>
    <mesh position={[0, s / 2, 0]}>
      <boxGeometry args={[s + 0.01, s + 0.01, s * 0.18]} />
      <Mat c={GOLD} />
    </mesh>
    <mesh position={[0, s / 2, 0]}>
      <boxGeometry args={[s * 0.18, s + 0.01, s + 0.01]} />
      <Mat c={GOLD} />
    </mesh>
  </group>
);

const SnowGround: React.FC<{ w?: number }> = ({ w = 12 }) => (
  <mesh position={[0, -0.05, 0]}>
    <cylinderGeometry args={[w / 2, w / 2, 0.1, 48]} />
    <Mat c="#FFFFFF" r={0.95} />
  </mesh>
);

const Snow: React.FC<{ frame: number }> = ({ frame }) => (
  <group>
    {Array.from({ length: 70 }, (_, i) => {
      const x = (rand(i) - 0.5) * 14;
      const z = (rand(i + 100) - 0.5) * 8;
      const y = 7 - ((((frame * (0.02 + rand(i + 7) * 0.02) + rand(i + 3) * 8) % 8) + 8) % 8);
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
    <Santa wave={frame / 5} />
    <group position={[-2.1, 0, -0.8]}>
      <Tree />
    </group>
    <group position={[1.6, 0, 0.6]} rotation={[0, 0.4, 0]}>
      <Gift c="#2F6FB3" />
    </group>
    <group position={[2.1, 0, -0.2]} rotation={[0, -0.3, 0]}>
      <Gift c={GREEN} s={0.65} />
    </group>
    <group position={[-1.3, 0, 0.8]} rotation={[0, 0.2, 0]}>
      <Gift c={ORANGE} s={0.4} />
    </group>
  </group>
);

const BishopStage: React.FC<{ frame: number; start: number }> = ({ frame, start }) => {
  // a stocking by the fire, gold coins dropping in one by one
  const coins = [];
  for (let i = 0; i < 4; i++) {
    const t0 = start + 70 + i * 28;
    const p = kf(frame, [[t0, 0], [t0 + 18, 1]]);
    if (frame < t0 || p >= 1) continue;
    coins.push(
      <mesh key={i} position={[-1.8, 2.6 - p * 1.4, 0.35]} rotation={[Math.PI / 2, frame / 4, 0]}>
        <cylinderGeometry args={[0.12, 0.12, 0.03, 20]} />
        <Mat c={GOLD} m={0.7} r={0.25} e={0.3} />
      </mesh>,
    );
  }
  const label = kf(frame, [[start + 30, 0], [start + 44, 1]]);
  return (
    <group>
      <SnowGround w={9} />
      <group position={[0.4, 0, 0]}>
        <Santa wave={0} bishop />
      </group>
      {/* fireplace mantel with a stocking */}
      <group position={[-1.8, 0, -0.2]}>
        <mesh position={[0, 0.9, 0]}>
          <boxGeometry args={[1.4, 1.8, 0.5]} />
          <Mat c="#B5603C" r={0.9} />
        </mesh>
        <mesh position={[0, 0.5, 0.2]}>
          <boxGeometry args={[0.8, 0.8, 0.2]} />
          <Mat c="#2A1A12" />
        </mesh>
        <mesh position={[0, 0.35, 0.28]}>
          <coneGeometry args={[0.22, 0.4, 12]} />
          <Mat c={ORANGE} e={0.6 + 0.3 * Math.sin(frame / 3)} />
        </mesh>
        <mesh position={[0, 1.85, 0.05]}>
          <boxGeometry args={[1.6, 0.12, 0.65]} />
          <Mat c="#8C4A2F" />
        </mesh>
        <group position={[0, 1.35, 0.45]}>
          <mesh position={[0, 0.1, 0]}>
            <boxGeometry args={[0.32, 0.6, 0.12]} />
            <Mat c={RED} />
          </mesh>
          <mesh position={[0.1, -0.25, 0]}>
            <boxGeometry args={[0.5, 0.22, 0.12]} />
            <Mat c={RED} />
          </mesh>
          <mesh position={[0, 0.42, 0]}>
            <boxGeometry args={[0.36, 0.14, 0.14]} />
            <Mat c={WHITE} r={0.95} />
          </mesh>
        </group>
      </group>
      {coins}
      <TextSprite text="Saint Nicholas" position={[0.4, -0.35, 1.4]} height={0.34} bg="#FFFFFF" opacity={label} />
      <TextSprite text="Myra · about 300 AD" position={[0.4, -0.95, 1.4]} height={0.3} bg={INK} fg="#FFFFFF" opacity={label} />
    </group>
  );
};

const Windmill: React.FC<{ frame: number }> = ({ frame }) => (
  <group>
    <mesh position={[0, 1.1, 0]}>
      <cylinderGeometry args={[0.45, 0.75, 2.2, 8]} />
      <Mat c="#C98B5B" />
    </mesh>
    <mesh position={[0, 2.4, 0]}>
      <coneGeometry args={[0.6, 0.6, 8]} />
      <Mat c="#5A3E2B" />
    </mesh>
    <group position={[0, 2.0, 0.55]} rotation={[0, 0, frame / 18]}>
      {[0, 1, 2, 3].map((k) => (
        <mesh key={k} rotation={[0, 0, (k * Math.PI) / 2]} position={[0, 0, 0]}>
          <boxGeometry args={[0.22, 2.4, 0.04]} />
          <Mat c={WHITE} />
        </mesh>
      ))}
    </group>
  </group>
);

const NameStage: React.FC<{ frame: number; start: number; end: number }> = ({ frame, start, end }) => {
  const names = ["Sint Nikolaas", "Sinterklaas", "Santa Claus"];
  const step = (end - start - 30) / 3;
  return (
    <group>
      <SnowGround w={9} />
      <group position={[-1.6, 0, -0.6]}>
        <Windmill frame={frame} />
      </group>
      <group position={[1.4, 0, 0]} rotation={[0, -0.4, 0]} scale={0.8}>
        <Santa wave={frame / 5} />
      </group>
      {names.map((n, i) => {
        const a = start + 15 + i * step;
        const o = i === 2 ? kf(frame, [[a, 0], [a + 10, 1]]) : window01(frame, a, a + step, 8);
        return <TextSprite key={n} text={n} position={[0, -0.6, 1.6]} height={i === 2 ? 0.5 : 0.42} bg={i === 2 ? RED : "#FFFFFF"} fg={i === 2 ? "#FFFFFF" : INK} opacity={o} />;
      })}
    </group>
  );
};

const Reindeer: React.FC<{ frame: number; i: number }> = ({ frame, i }) => {
  const leg = Math.sin(frame / 4 + i) * 0.5;
  return (
    <group>
      <mesh position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <capsuleGeometry args={[0.16, 0.45, 6, 12]} />
        <Mat c="#8B5A3C" />
      </mesh>
      <mesh position={[0.4, 0.22, 0]}>
        <sphereGeometry args={[0.12, 12, 10]} />
        <Mat c="#8B5A3C" />
      </mesh>
      <mesh position={[0.52, 0.2, 0]}>
        <sphereGeometry args={[0.04, 8, 6]} />
        <Mat c="#2A1A12" />
      </mesh>
      {[-0.06, 0.06].map((z) => (
        <mesh key={z} position={[0.38, 0.42, z]} rotation={[z * 4, 0, -0.3]}>
          <cylinderGeometry args={[0.018, 0.018, 0.25, 6]} />
          <Mat c="#D9C3A0" />
        </mesh>
      ))}
      {[
        [0.2, 0.08, leg],
        [0.2, -0.08, -leg],
        [-0.22, 0.08, -leg],
        [-0.22, -0.08, leg],
      ].map(([x, z, r], k) => (
        <mesh key={k} position={[x, -0.25, z]} rotation={[0, 0, r * 0.6]}>
          <cylinderGeometry args={[0.03, 0.03, 0.32, 6]} />
          <Mat c="#6B4226" />
        </mesh>
      ))}
    </group>
  );
};

const SleighStage: React.FC<{ frame: number; start: number }> = ({ frame, start }) => {
  const t = frame - start;
  const bob = Math.sin(t / 10) * 0.15;
  const count = Math.min(8, Math.max(0, Math.floor((t - 20) / 8) + 1));
  return (
    <group position={[-0.3, 1.6 + bob, 0]} rotation={[0, 0, 0.08]} scale={0.82}>
      {/* sleigh */}
      <group position={[-1.9, 0, 0]}>
        <mesh position={[0, 0.25, 0]}>
          <boxGeometry args={[1.2, 0.55, 0.8]} />
          <Mat c={RED} />
        </mesh>
        <mesh position={[-0.5, 0.6, 0]}>
          <boxGeometry args={[0.2, 0.6, 0.8]} />
          <Mat c={RED} />
        </mesh>
        <mesh position={[0, 0.55, 0]}>
          <boxGeometry args={[1.25, 0.06, 0.85]} />
          <Mat c={GOLD} m={0.5} r={0.35} />
        </mesh>
        {[-0.38, 0.38].map((z) => (
          <mesh key={z} position={[0.05, -0.15, z]}>
            <boxGeometry args={[1.5, 0.06, 0.06]} />
            <Mat c={GOLD} m={0.6} r={0.3} />
          </mesh>
        ))}
        <group position={[-0.1, 0.55, 0]} scale={0.55}>
          <Gift c="#2F6FB3" />
        </group>
        <group position={[0.25, 0.55, 0.1]} scale={0.5}>
          <Gift c={GREEN} />
        </group>
      </group>
      {/* eight reindeer, in four pairs */}
      {Array.from({ length: 8 }, (_, i) => {
        const pair = Math.floor(i / 2);
        const side = i % 2 ? 0.32 : -0.32;
        const show = i < count ? 1 : 0;
        return (
          <group key={i} position={[-0.6 + pair * 1.0, 0.1 + pair * 0.08, side]} scale={[show, show, show]}>
            <Reindeer frame={frame} i={i} />
          </group>
        );
      })}
      <TextSprite text={`${count} reindeer`} position={[0.6, 1.35, 0.6]} height={0.38} bg="#FFFFFF" opacity={count > 0 ? 1 : 0} />
      <TextSprite text="1823 poem" position={[-1.9, 1.35, 0.6]} height={0.32} bg={INK} fg="#FFFFFF" />
    </group>
  );
};

const RedSuitStage: React.FC<{ frame: number; start: number }> = ({ frame, start }) => {
  const slide = kf(frame, [[start + 20, 0], [start + 60, 1]]);
  const tag = kf(frame, [[start + 70, 0], [start + 84, 1]]);
  return (
    <group>
      <SnowGround w={9} />
      <group rotation={[0, Math.sin(frame / 40) * 0.4, 0]}>
        <Santa wave={frame / 5} />
      </group>
      {/* timeline */}
      <group position={[0, -0.35, 1.6]}>
        <mesh>
          <boxGeometry args={[3.0 * slide + 0.01, 0.06, 0.06]} />
          <Mat c={INK} />
        </mesh>
        <mesh position={[-1.15, 0, 0]} scale={[slide, slide, slide]}>
          <sphereGeometry args={[0.13, 14, 12]} />
          <Mat c={RED} e={0.3} />
        </mesh>
        <mesh position={[1.15, 0, 0]} scale={[slide, slide, slide]}>
          <sphereGeometry args={[0.13, 14, 12]} />
          <Mat c="#888" />
        </mesh>
        <TextSprite text="1800s: red suit" position={[-1.15, 0.42, 0.1]} height={0.26} bg={RED} fg="#FFFFFF" opacity={slide} />
        <TextSprite text="1931: soda ads" position={[1.15, 0.42, 0.1]} height={0.26} bg="#FFFFFF" opacity={slide} />
      </group>
      <TextSprite text="red came first!" position={[0, -1.1, 1.6]} height={0.34} bg={ORANGE} fg="#FFFFFF" opacity={tag} />
    </group>
  );
};

const Phone: React.FC<{ ring: number; frame: number }> = ({ ring, frame }) => {
  const shake = ring * Math.sin(frame * 1.7) * 0.08;
  const lift = kf(ring, [[0, 0], [1, 0]]);
  return (
    <group rotation={[0, 0, shake]}>
      <mesh position={[0, 0.25, 0]}>
        <boxGeometry args={[1.1, 0.5, 0.9]} />
        <Mat c={RED} r={0.35} />
      </mesh>
      <mesh position={[0, 0.5, 0.1]} rotation={[-0.4, 0, 0]}>
        <cylinderGeometry args={[0.3, 0.3, 0.06, 32]} />
        <Mat c={WHITE} />
      </mesh>
      {/* handset */}
      <group position={[0, 0.72 + lift, -0.1]}>
        <mesh>
          <boxGeometry args={[1.0, 0.14, 0.2]} />
          <Mat c={RED} r={0.35} />
        </mesh>
        {[-0.45, 0.45].map((x) => (
          <mesh key={x} position={[x, -0.08, 0]}>
            <sphereGeometry args={[0.14, 14, 10]} />
            <Mat c={RED} r={0.35} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

const Radar: React.FC<{ frame: number; on: number; blip: number }> = ({ frame, on, blip }) => {
  const sweep = frame / 12;
  const bx = 0.55;
  const by = 0.35;
  return (
    <group>
      <mesh rotation={[0, 0, 0]}>
        <cylinderGeometry args={[1.25, 1.25, 0.12, 48]} />
        <Mat c="#2B2F36" r={0.5} />
      </mesh>
      <mesh position={[0, 0.07, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.12, 48]} />
        <meshStandardMaterial color="#0E3B22" emissive="#0E3B22" emissiveIntensity={0.6 * on} />
      </mesh>
      {[0.4, 0.8].map((r) => (
        <mesh key={r} position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[r - 0.015, r + 0.015, 48]} />
          <meshBasicMaterial color="#3DDC84" transparent opacity={0.6 * on} />
        </mesh>
      ))}
      <mesh position={[Math.cos(sweep) * 0.55, 0.09, -Math.sin(sweep) * 0.55]} rotation={[-Math.PI / 2, 0, sweep]}>
        <planeGeometry args={[1.1, 0.04]} />
        <meshBasicMaterial color="#3DDC84" transparent opacity={on} />
      </mesh>
      {blip > 0.01 ? (
        <group position={[bx, 0.12, -by]}>
          <mesh>
            <sphereGeometry args={[0.07 * (1 + 0.3 * Math.sin(frame / 3)), 12, 10]} />
            <meshBasicMaterial color={RED} />
          </mesh>
        </group>
      ) : null}
    </group>
  );
};

const TrackerStage: React.FC<{ frame: number; start: number }> = ({ frame, start }) => {
  const ring = window01(frame, start + 30, start + 150, 6);
  const wrong = window01(frame, start + 45, start + 210, 10);
  const radarOn = kf(frame, [[start + 190, 0], [start + 215, 1]]);
  const blip = kf(frame, [[start + 240, 0], [start + 250, 1]]);
  const tracker = kf(frame, [[start + 270, 0], [start + 285, 1]]);
  return (
    <group>
      <group position={[-1.4, 0, 0.3]}>
        <Phone ring={ring} frame={frame} />
      </group>
      <group position={[1.25, 0.1, -0.2]} rotation={[0.9, 0, 0]} scale={0.82}>
        <Radar frame={frame} on={radarOn} blip={blip} />
      </group>
      <TextSprite text="1955" position={[-1.4, 1.55, 0.4]} height={0.38} bg={INK} fg="#FFFFFF" />
      <TextSprite text="wrong number!" position={[-1.4, -0.45, 1.0]} height={0.32} bg={RED} fg="#FFFFFF" opacity={wrong} />
      <TextSprite text="Santa Tracker" position={[1.3, -0.65, 1.0]} height={0.36} bg={ORANGE} fg="#FFFFFF" opacity={tracker} />
    </group>
  );
};

export const SantaScene: React.FC<{ segments: Segment[] }> = ({ segments }) => {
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
    [hook, [3.5, 2.6, 13.0]],
    [b1 - 14, [1.5, 2.0, 11.5]],
    [b1 + 24, [2.5, 2.6, 13.5]],
    [b2 - 20, [-0.5, 2.2, 12.5]],
    [b2 + 22, [0.5, 2.6, 13.5]],
    [b3 - 14, [-0.5, 2.2, 12.5]],
    [b3 + 22, [1.4, 2.8, 15.5]],
    [b4 - 14, [0.2, 2.4, 15.0]],
    [b4 + 22, [2.0, 2.8, 14.0]],
    [rev - 14, [0.5, 2.4, 13.5]],
    [rev + 24, [0.6, 3.6, 13.5]],
    [out - 6, [0, 3.2, 12.8]],
    [out + 24, [3.5, 2.6, 13.0]],
    [end, [2.0, 2.2, 14.0]],
  ]);
  const look = kf3(frame, [
    [hook, [0, 1.5, 0]],
    [b1 + 24, [0, 1.7, 0]],
    [b3 - 14, [0, 1.7, 0]],
    [b3 + 22, [0, 1.9, 0]],
    [b4 - 14, [0, 1.9, 0]],
    [b4 + 22, [0, 2.1, 0]],
    [rev - 14, [0, 2.1, 0]],
    [rev + 24, [0, 0.5, 0]],
    [out - 6, [0, 0.5, 0]],
    [out + 24, [0, 1.5, 0]],
    [end, [0, 1.5, 0]],
  ]);
  aimCamera(camera, pos, look);

  return (
    <>
      <ambientLight intensity={0.8} />
      <hemisphereLight args={["#FFFFFF", "#B8C4D4", 0.55]} />
      <directionalLight position={[4, 6, 8]} intensity={1.3} />
      <directionalLight position={[-5, 3, -4]} intensity={0.45} />
      <GradientSky top="#EEF4FA" mid="#D6E4F0" bottom="#B8CCE0" />
      <Snow frame={frame} />

      <Stage s={sA}>
        <HookStage frame={frame} />
      </Stage>
      <Stage s={sB}>
        <BishopStage frame={frame} start={b1} />
      </Stage>
      <Stage s={sC}>
        <NameStage frame={frame} start={b2} end={b3} />
      </Stage>
      <Stage s={sD}>
        <SleighStage frame={frame} start={b3} />
      </Stage>
      <Stage s={sE}>
        <RedSuitStage frame={frame} start={b4} />
      </Stage>
      <Stage s={sF}>
        <TrackerStage frame={frame} start={rev} />
      </Stage>
    </>
  );
};
