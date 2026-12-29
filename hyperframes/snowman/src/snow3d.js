// EP.29 "snowman facts" 3D scene, ported from the Remotion/React Three Fiber version (src/three/Snowman3D.tsx).
// Every frame is rebuilt from the timeline time alone (HyperFrames seek protocol), so renders are deterministic.
import * as THREE from "three";

const FPS = 30;
const W = 1080;
const H = 1920;
// Segment start frames (hook, beat1-4, reveal, outro) and total length, same as the Remotion timeline.
const SEG = [0, 112, 303, 529, 730, 906, 1152];
const END = 1228;

const ORANGE = "#FF6B00";
const INK = "#0B0B0C";
const SNOW = "#FBFDFF";
const PINK = "#FF9EB5";
const BLUSH = "#FFB3C1";
const MINT = "#8FD3C7";
const SKYBLUE = "#9CCBF0";
const LILAC = "#C9B6FF";
const BROWN = "#7A4B2A";

// ---------- maths (same curves as Remotion's interpolate + Easing.inOut(Easing.cubic)) ----------
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const kf = (f, keys) => {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [fa, va] = keys[i];
    const [fb, vb] = keys[i + 1];
    if (f <= fb) return va + (vb - va) * ease((f - fa) / (fb - fa));
  }
  return keys[keys.length - 1][1];
};
const kf3 = (f, keys) => [0, 1, 2].map((i) => kf(f, keys.map(([k, v]) => [k, v[i]])));
const window01 = (f, from, to, len = 14) => kf(f, [[from, 0], [from + len, 1], [to - len, 1], [to, 0]]);
const rand = (i) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ---------- cached geometry / materials, fresh objects per frame ----------
const geoCache = new Map();
const G = (kind, ...args) => {
  const key = kind + ":" + args.map((a) => (typeof a === "number" ? a.toFixed(4) : a)).join(",");
  let g = geoCache.get(key);
  if (!g) {
    g = new THREE[kind + "Geometry"](...args);
    geoCache.set(key, g);
  }
  return g;
};
const matCache = new Map();
const cachedMat = (Cls, params) => {
  const key = Cls.name + JSON.stringify(params);
  let m = matCache.get(key);
  if (!m) {
    m = new Cls(params);
    matCache.set(key, m);
  }
  return m;
};
const std = (c, r = 0.55, m = 0, e = 0) => cachedMat(THREE.MeshStandardMaterial, { color: c, roughness: r, metalness: m, emissive: c, emissiveIntensity: e });
const stdP = (p) => cachedMat(THREE.MeshStandardMaterial, p);
const basic = (c, opacity) =>
  opacity === undefined ? cachedMat(THREE.MeshBasicMaterial, { color: c }) : cachedMat(THREE.MeshBasicMaterial, { color: c, transparent: true, opacity: +opacity.toFixed(3) });

const setT = (o, p, r, s) => {
  if (p) o.position.set(p[0], p[1], p[2]);
  if (r) o.rotation.set(r[0], r[1], r[2]);
  if (s !== undefined) typeof s === "number" ? o.scale.setScalar(s) : o.scale.set(s[0], s[1], s[2]);
  return o;
};
const M = (geo, mat, p, r, s) => setT(new THREE.Mesh(geo, mat), p, r, s);
const Gp = (p, r, s, ...kids) => {
  const g = setT(new THREE.Group(), p, r, s);
  for (const k of kids.flat(Infinity)) if (k) g.add(k);
  return g;
};

// ---------- text labels (camera-facing sprites, Mali 700) ----------
const texCache = new Map();
const textTexture = (text, bg = "#FFFFFF", fg = INK, pill = true) => {
  const key = [text, bg, fg, pill].join("|");
  if (texCache.has(key)) return texCache.get(key);
  const c = document.createElement("canvas");
  const font = "700 88px Mali, sans-serif";
  const g0 = c.getContext("2d");
  g0.font = font;
  const w = Math.ceil(g0.measureText(text).width) + (pill ? 110 : 30);
  c.width = Math.max(160, w);
  c.height = 170;
  const g = c.getContext("2d");
  if (pill) {
    g.fillStyle = bg;
    g.beginPath();
    g.roundRect(8, 8, c.width - 16, c.height - 16, 76);
    g.fill();
    g.lineWidth = 10;
    g.strokeStyle = INK;
    g.stroke();
  }
  g.font = font;
  g.fillStyle = fg;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(text, c.width / 2, 92);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  const out = { t, aspect: c.width / c.height };
  texCache.set(key, out);
  return out;
};
const Label = (text, position, height = 0.4, opacity = 1, bg, fg) => {
  if (opacity <= 0.001) return null;
  const { t, aspect } = textTexture(text, bg, fg);
  const mat = cachedMat(THREE.SpriteMaterial, { map: t, transparent: true, opacity: +opacity.toFixed(3), depthTest: false });
  return setT(new THREE.Sprite(mat), position, null, [height * aspect, height, 1]);
};

const Stage = (s, child) => (s <= 0.001 ? null : Gp(null, null, ease(s), child));

// ---------- characters and props ----------
const Eye = (x, y, z, r, lashes, blink = 1) =>
  Gp([x, y, z], null, [1, blink, 1],
    M(G("Sphere", r, 20, 16), std("#141418", 0.15)),
    M(G("Sphere", r * 0.32, 12, 10), basic("#FFFFFF"), [r * 0.35, r * 0.4, r * 0.75]),
    lashes
      ? [-0.6, 0, 0.6].map((a) =>
          M(G("Box", r * 0.18, r * 0.6, r * 0.1), std("#141418"), [Math.sin(a) * r * 1.05 + (x < 0 ? -r * 0.3 : r * 0.3), r * 1.05, 0], [0, 0, -a + (x < 0 ? 0.4 : -0.4)]),
        )
      : null,
  );

const CuteSnowman = (frame, { balls = 3, wave = false, hat = "beanie", scarf = ORANGE, lashes = false, seed = 0, arms = true } = {}) => {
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
  const snowMat = std(SNOW, 0.85);

  let hatObj = null;
  if (hat === "beanie") {
    hatObj = Gp([0, rh * 0.62, 0], null, undefined,
      M(G("Sphere", rh * 0.82, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2), std(LILAC, 0.9), null, null, [1, 0.75, 1]),
      M(G("Torus", rh * 0.8, rh * 0.12, 10, 32), std("#FFFFFF", 0.95), null, [Math.PI / 2, 0, 0]),
      M(G("Sphere", rh * 0.2, 14, 12), std(PINK, 0.95), [0, rh * 0.7, 0]),
    );
  } else if (hat === "bucket") {
    hatObj = Gp([0, rh * 0.78, 0], [0, 0, 0.12], undefined,
      M(G("Cylinder", rh * 0.55, rh * 0.7, rh * 0.55, 24), std(SKYBLUE, 0.4)),
      M(G("Cylinder", rh * 0.78, rh * 0.78, 0.04, 24), std(SKYBLUE, 0.4), [0, -rh * 0.27, 0]),
    );
  } else if (hat === "bow") {
    hatObj = Gp([rh * 0.45, rh * 0.75, 0.1], [0, 0, -0.4], undefined,
      [-1, 1].map((sx) => M(G("Cone", rh * 0.2, rh * 0.38, 12), std(PINK), [sx * rh * 0.22, 0, 0], [0, 0, (sx * Math.PI) / 2])),
      M(G("Sphere", rh * 0.1, 12, 10), std(PINK)),
    );
  }

  return Gp([0, bounce, 0], null, [1 + bounce * 0.3, squash, 1 + bounce * 0.3],
    M(G("Sphere", r1, 36, 28), snowMat, [0, y1, 0]),
    balls === 3 ? M(G("Sphere", r2, 36, 28), snowMat, [0, y2, 0]) : null,
    (balls === 3 ? [y2 + 0.12, y2 - 0.18, y1 + 0.15] : [y1 + 0.1, y1 - 0.25]).map((y, i) =>
      M(G("Sphere", 0.06, 12, 10), std(i % 2 ? PINK : MINT), [0, y, (balls === 3 && i < 2 ? r2 : r1) * 0.97]),
    ),
    Gp([0, yh, 0], null, undefined,
      M(G("Sphere", rh, 36, 28), snowMat),
      Eye(-rh * 0.36, rh * 0.18, rh * 0.86, rh * 0.17, lashes, blink),
      Eye(rh * 0.36, rh * 0.18, rh * 0.86, rh * 0.17, lashes, blink),
      [-1, 1].map((sx) =>
        M(G("Sphere", rh * 0.16, 14, 10), stdP({ color: BLUSH, emissive: BLUSH, emissiveIntensity: 0.35, transparent: true, opacity: 0.9 }), [sx * rh * 0.6, -rh * 0.12, rh * 0.76], null, [1, 0.6, 0.3]),
      ),
      M(G("Cone", rh * 0.11, rh * 0.42, 14), std(ORANGE), [0, -rh * 0.02, rh * 1.02], [Math.PI / 2, 0, 0]),
      M(G("Torus", rh * 0.16, rh * 0.035, 8, 20, Math.PI), std("#141418"), [0, -rh * 0.28, rh * 0.9], [0.2, 0, Math.PI]),
      hatObj,
    ),
    Gp([0, yh - rh * 0.88, 0], null, undefined,
      M(G("Torus", rh * 0.72, rh * 0.15, 12, 32), std(scarf, 0.9), null, [Math.PI / 2, 0, 0]),
      M(G("Box", rh * 0.26, rh * 0.7, rh * 0.1), std(scarf, 0.9), [rh * 0.4, -rh * 0.35, rh * 0.62], [0.15, 0, 0.2]),
    ),
    arms
      ? [-1, 1].map((sx) =>
          Gp([sx * armR * 0.92, armY, 0], [0, 0, sx * (sx > 0 ? waveA : 0.25) * -1 - (sx * Math.PI) / 2 + sx * 1.2], undefined,
            M(G("Cylinder", 0.03, 0.035, 0.65, 8), std(BROWN), [sx * 0.32, 0, 0], [0, 0, Math.PI / 2]),
            M(G("Sphere", 0.09, 12, 10), std(sx > 0 ? PINK : MINT, 0.9), [sx * 0.66, 0, 0]),
          ),
        )
      : null,
  );
};

const PineTree = (s = 1) =>
  Gp(null, null, s,
    M(G("Cylinder", 0.1, 0.12, 0.4, 8), std(BROWN), [0, 0.2, 0]),
    [[0.7, 0.8, 0.7], [0.55, 0.7, 1.15], [0.38, 0.6, 1.55]].map(([r, h, y]) => [
      M(G("Cone", r, h, 16), std("#5FBF8F"), [0, y, 0]),
      M(G("Cone", r * 0.75, h * 0.5, 16), std(SNOW, 0.9), [0, y + h * 0.18, 0]),
    ]),
  );

const SnowGround = (w = 12) => M(G("Cylinder", w / 2, w / 2, 0.12, 48), std("#FFFFFF", 0.95), [0, -0.06, 0]);

const Snowfall = (frame) =>
  Gp(null, null, undefined,
    Array.from({ length: 70 }, (_, i) => {
      const x = (rand(i) - 0.5) * 14;
      const z = (rand(i + 100) - 0.5) * 8;
      const y = 7 - ((((frame * (0.018 + rand(i + 7) * 0.02) + rand(i + 3) * 8) % 8) + 8) % 8);
      return M(G("Sphere", 0.05, 8, 6), basic("#FFFFFF"), [x + Math.sin(frame / 30 + i) * 0.2, y, z]);
    }),
  );

// ---------- stages ----------
const HookStage = (frame) =>
  Gp(null, null, undefined, SnowGround(), CuteSnowman(frame, { wave: true }), Gp([-2.2, 0, -1.0], null, undefined, PineTree(1.1)), Gp([2.3, 0, -1.2], null, undefined, PineTree(0.9)));

const BookStage = (frame, start) => {
  const open = kf(frame, [[start + 5, 0], [start + 35, 1]]);
  const pop = kf(frame, [[start + 45, 0], [start + 65, 1]]);
  const tag = kf(frame, [[start + 60, 0], [start + 74, 1]]);
  const lines = [];
  for (let i = 0; i < 6; i++) lines.push(M(G("Box", 1.1 - (i % 3) * 0.2, 0.01, 0.04), std("#C9B48E"), [-1.0, 0.13, -0.55 + i * 0.22]));
  return Gp([0, 0.6, 0], [0.5, 0, 0], undefined,
    Gp(null, [0, 0, (1 - open) * 1.4], undefined, M(G("Box", 1.9, 0.12, 1.6), std("#FFF3DC", 0.9), [-1.0, 0.05, 0]), lines),
    M(G("Box", 1.9, 0.12, 1.6), std("#FFF3DC", 0.9), [1.0, 0.05, 0]),
    M(G("Box", 4.0, 0.08, 1.75), std("#8C4A2F"), [0, -0.04, 0]),
    Gp([1.35, 0.1, 0.15], [-0.5, 0, 0], [0.32 * pop, 0.32 * pop, 0.32 * pop], CuteSnowman(frame, { hat: "none", arms: false, seed: 2 })),
    M(G("Ring", 0.42, 0.48, 40), basic(ORANGE, pop), [1.35, 0.13, 0.15], [-Math.PI / 2, 0, 0]),
    Gp(null, [-0.5, 0, 0], undefined,
      Label("1380", [0, 1.6, 0], 0.55, tag, ORANGE, "#FFFFFF"),
      Label("a margin doodle", [0, -0.9, 0.9], 0.3, tag, "#FFFFFF"),
    ),
  );
};

const House = (c, h = 1.0) =>
  Gp(null, null, undefined,
    M(G("Box", 0.8, h, 0.7), std(c), [0, h / 2, 0]),
    M(G("Cone", 0.62, 0.55, 4), std("#B5603C"), [0, h + 0.28, 0], [0, Math.PI / 4, 0]),
    M(G("Cone", 0.36, 0.22, 4), std(SNOW), [0, h + 0.45, 0], [0, Math.PI / 4, 0]),
    M(G("Box", 0.22, 0.26, 0.02), std("#FFE08A", 0.55, 0, 0.5), [0, h * 0.55, 0.36]),
  );

const BrusselsStage = (frame, start, end) => {
  const count = Math.round(kf(frame, [[start + 30, 0], [end - 50, 110]]));
  const minis = [];
  for (let i = 0; i < 14; i++) {
    const t0 = start + 25 + i * 8;
    const p = kf(frame, [[t0, 0], [t0 + 10, 1]]);
    if (p <= 0.001) continue;
    const row = i % 2;
    const x = -3.0 + (i / 13) * 6.0;
    minis.push(
      Gp([x, 0, 0.6 + row * 0.7], null, [0.28 * p, 0.28 * p, 0.28 * p],
        CuteSnowman(frame, { seed: i, hat: i % 3 === 0 ? "beanie" : i % 3 === 1 ? "bucket" : "none", scarf: [ORANGE, PINK, MINT][i % 3], arms: false }),
      ),
    );
  }
  return Gp(null, null, undefined,
    SnowGround(9),
    [[-2.6, "#F6D6A8", 1.0], [-1.7, "#F7C6C6", 1.3], [1.7, "#CDE7D8", 1.1], [2.6, "#D9D2F5", 1.4]].map(([x, c, h]) => Gp([x, 0, -1.2], null, undefined, House(c, h))),
    Gp([0, 0, -1.5], null, undefined,
      M(G("Box", 1.2, 1.7, 0.8), std("#EDE3D3"), [0, 0.85, 0]),
      M(G("Box", 0.5, 0.8, 0.5), std("#EDE3D3"), [0, 2.1, 0]),
      M(G("Cone", 0.42, 0.5, 4), std("#B5603C"), [0, 2.75, 0], [0, Math.PI / 4, 0]),
      M(G("Circle", 0.16, 20), std("#FFFFFF"), [0, 2.1, 0.26]),
    ),
    minis,
    Label(`${count} snowmen`, [0, -0.55, 2.0], 0.42, count > 0 ? 1 : 0, "#FFFFFF"),
    Label("Brussels · 1511", [0, -1.15, 2.0], 0.32, 1, INK, "#FFFFFF"),
  );
};

const JapanStage = (frame, start) => {
  const dropJ = kf(frame, [[start + 10, 3], [start + 28, 0]]);
  const dropW = kf(frame, [[start + 30, 3], [start + 48, 0]]);
  const tag = kf(frame, [[start + 50, 0], [start + 64, 1]]);
  return Gp(null, null, undefined,
    SnowGround(9),
    Gp([-1.3, dropJ, 0], null, undefined, CuteSnowman(frame, { balls: 2, hat: "bucket", scarf: PINK, arms: false, seed: 1 })),
    Gp([1.3, dropW, 0], null, 0.85, CuteSnowman(frame, { balls: 3, hat: "beanie", seed: 3 })),
    Label("Japan: 2", [-1.3, -0.5, 1.4], 0.38, tag, ORANGE, "#FFFFFF"),
    Label("West: 3", [1.3, -0.5, 1.4], 0.38, tag, "#FFFFFF"),
  );
};

const Flake = (s = 1) => {
  const ice = stdP({ color: "#BFE3FF", roughness: 0.2, metalness: 0.1, emissive: "#9CCBF0", emissiveIntensity: 0.3 });
  const ice2 = stdP({ color: "#BFE3FF", roughness: 0.2 });
  return Gp(null, null, s,
    [0, 1, 2].map((k) =>
      Gp(null, [0, 0, (k * Math.PI) / 3], undefined,
        M(G("Box", 0.9, 0.07, 0.07), ice),
        [-0.3, 0.3].map((x) =>
          Gp([x, 0, 0], null, undefined,
            M(G("Box", 0.2, 0.05, 0.05), ice2, [Math.sign(x) * 0.06, 0.06, 0], [0, 0, 0.8]),
            M(G("Box", 0.2, 0.05, 0.05), ice2, [Math.sign(x) * 0.06, -0.06, 0], [0, 0, -0.8]),
          ),
        ),
      ),
    ),
  );
};

const GlueStage = (frame, start) => {
  const fill = kf(frame, [[start + 10, 0], [start + 40, 1]]);
  const drops = kf(frame, [[start + 60, 0], [start + 80, 1]]);
  const together = kf(frame, [[start + 85, 0], [start + 120, 1]]);
  const tag = kf(frame, [[start + 80, 0], [start + 94, 1]]);
  const flakes = [[-0.55, 0.5], [0.55, 0.5], [0, -0.45]];
  const k = 1.6 - 0.55 * together;
  return Gp(null, null, undefined,
    Gp([-1.5, 0.5, 0], null, 0.8,
      M(G("Capsule", 0.2, 2.4, 8, 16), stdP({ color: "#FFFFFF", transparent: true, opacity: 0.55, roughness: 0.1 }), [0, 1.4, 0]),
      M(G("Sphere", 0.36, 20, 16), std("#FF6B6B"), [0, 0, 0]),
      M(G("Cylinder", 0.1, 0.1, 0.4 + 1.2 * fill, 12), std("#FF6B6B"), [0, 0.2 + 0.6 * fill, 0]),
      M(G("Box", 0.25, 0.05, 0.05), std(INK), [0.3, 1.4, 0]),
      Label("0°C", [0.85, 1.4, 0.2], 0.34, 1, "#FFFFFF"),
    ),
    Gp([0.9, 1.6, 0], null, undefined,
      flakes.map(([x, y], i) => Gp([x * k, y * k, 0], [0, 0, frame / 60 + i], undefined, Flake(1.1))),
      drops > 0.01
        ? [[0, 0.5], [-0.3, 0], [0.3, 0]].map(([x, y]) =>
            M(G("Sphere", 0.14, 16, 12), stdP({ color: "#4FA8FF", roughness: 0.05, metalness: 0.2, emissive: "#4FA8FF", emissiveIntensity: 0.3, transparent: true, opacity: 0.9 }), [x * k, y * k, 0.1], null, [drops, drops * 1.2, drops]),
          )
        : null,
    ),
    Label("water = glue", [0.9, -0.35, 0.6], 0.42, tag, ORANGE, "#FFFFFF"),
  );
};

const Person = () =>
  Gp(null, null, undefined, M(G("Capsule", 0.08, 0.3, 4, 8), std(SKYBLUE), [0, 0.25, 0]), M(G("Sphere", 0.09, 12, 10), std("#F2C7A5"), [0, 0.55, 0]));

const GiantStage = (frame, start) => {
  const grow = kf(frame, [[start + 5, 0.15], [start + 70, 1]]);
  const arrow = kf(frame, [[start + 70, 0], [start + 95, 1]]);
  const tag = kf(frame, [[start + 95, 0], [start + 108, 1]]);
  const HT = 4.3;
  return Gp(null, null, undefined,
    SnowGround(9),
    Gp([0.2, 0, -0.4], null, [1.45 * grow, 1.45 * grow, 1.45 * grow], CuteSnowman(frame, { hat: "bow", scarf: PINK, lashes: true, seed: 5 })),
    Gp([-1.6, 0, 1.0], null, 0.9, Person()),
    Label("you", [-1.6, 0.95, 1.1], 0.22, 1, "#FFFFFF"),
    Gp([2.2, 0, 0.2], null, undefined,
      M(G("Cylinder", 0.035, 0.035, HT * arrow + 0.01, 8), std(ORANGE), [0, (HT * arrow) / 2, 0]),
      arrow > 0.95 ? [M(G("Cone", 0.12, 0.25, 12), std(ORANGE), [0, HT, 0]), M(G("Cone", 0.12, 0.25, 12), std(ORANGE), [0, 0.1, 0], [Math.PI, 0, 0])] : null,
      Label("37 m", [0, HT * 0.55, 0.3], 0.5, tag, ORANGE, "#FFFFFF"),
    ),
    Label("snowwoman!", [0.2, -0.55, 1.6], 0.4, tag, PINK, "#FFFFFF"),
  );
};

// ---------- renderer ----------
const canvas = document.getElementById("gl");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping; // Remotion's <ThreeCanvas flat>

const camera = new THREE.PerspectiveCamera(38, W / H, 0.1, 100);
const scene = new THREE.Scene();

const skyTex = (() => {
  const c = document.createElement("canvas");
  c.width = 8;
  c.height = 256;
  const g = c.getContext("2d");
  const grad = g.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, "#F4F1FF");
  grad.addColorStop(0.5, "#E3ECFA");
  grad.addColorStop(1, "#CFE0F5");
  g.fillStyle = grad;
  g.fillRect(0, 0, 8, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
})();
const statics = new THREE.Group();
statics.add(new THREE.AmbientLight(0xffffff, 0.85));
statics.add(new THREE.HemisphereLight("#FFFFFF", "#D8C8F0", 0.55));
const key = new THREE.DirectionalLight(0xffffff, 1.25);
key.position.set(4, 6, 8);
statics.add(key);
const rim = new THREE.DirectionalLight(0xffffff, 0.45);
rim.position.set(-5, 3, -4);
statics.add(rim);
statics.add(new THREE.Mesh(new THREE.SphereGeometry(60, 32, 24), new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide })));
scene.add(statics);
let dyn = null;

const aim = (pos, look, shiftDown = 170) => {
  camera.position.set(pos[0], pos[1], pos[2]);
  camera.lookAt(look[0], look[1], look[2]);
  camera.setViewOffset(W, H, 0, -shiftDown, W, H);
  camera.updateProjectionMatrix();
};

function renderAt(t) {
  const frame = Math.min(END - 1, Math.max(0, Math.round(t * FPS)));
  const [hook, b1, b2, b3, b4, rev, out] = SEG;
  const end = END;
  const sA = Math.max(window01(frame, -20, b1 + 12), window01(frame, out - 14, end + 30));
  const sB = window01(frame, b1 - 6, b2 + 10);
  const sC = window01(frame, b2 - 6, b3 + 10);
  const sD = window01(frame, b3 - 6, b4 + 10);
  const sE = window01(frame, b4 - 6, rev + 10);
  const sF = window01(frame, rev - 6, out + 10);

  const pos = kf3(frame, [
    [hook, [3.0, 2.8, 14.5]], [b1 - 14, [1.2, 2.4, 13.0]], [b1 + 24, [1.5, 3.4, 12.0]], [b2 - 20, [-0.5, 3.0, 11.5]],
    [b2 + 22, [1.5, 3.2, 15.0]], [b3 - 14, [-0.5, 2.8, 14.5]], [b3 + 22, [1.5, 2.6, 13.0]], [b4 - 14, [-1.0, 2.2, 12.5]],
    [b4 + 22, [0.5, 2.2, 12.5]], [rev - 14, [-0.5, 2.0, 12.0]], [rev + 24, [2.5, 1.6, 15.0]], [out - 6, [1.0, 2.2, 16.0]],
    [out + 24, [3.0, 2.8, 14.5]], [end, [1.8, 2.6, 15.0]],
  ]);
  const look = kf3(frame, [
    [hook, [0, 2.3, 0]], [b1 - 14, [0, 2.2, 0]], [b1 + 24, [0, 1.0, 0]], [b2 - 20, [0, 1.0, 0]], [b2 + 22, [0, 1.9, 0]],
    [b3 - 14, [0, 1.6, 0]], [b3 + 22, [0, 1.6, 0]], [b4 + 22, [0, 1.6, 0]], [rev + 24, [0, 2.4, 0]], [out - 6, [0, 2.6, 0]],
    [out + 24, [0, 2.3, 0]], [end, [0, 2.3, 0]],
  ]);
  aim(pos, look);

  if (dyn) scene.remove(dyn);
  dyn = Gp(null, null, undefined,
    Snowfall(frame),
    Stage(sA, HookStage(frame)),
    Stage(sB, BookStage(frame, b1)),
    Stage(sC, BrusselsStage(frame, b2, b3)),
    Stage(sD, JapanStage(frame, b3)),
    Stage(sE, GlueStage(frame, b4)),
    Stage(sF, GiantStage(frame, rev)),
  );
  scene.add(dyn);
  renderer.render(scene, camera);
}

let ready = false;
let pending = 0;
window.addEventListener("hf-seek", (e) => {
  pending = e.detail.time;
  if (ready) renderAt(pending);
});

(async () => {
  await Promise.all([document.fonts.load('700 88px "Mali"'), document.fonts.load('600 26px "Mali"')]);
  renderAt(0);
  await renderer.compileAsync(scene, camera);
  ready = true;
  renderAt(pending);
  window.__snowReady && window.__snowReady();
})();
