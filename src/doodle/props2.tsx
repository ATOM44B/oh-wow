// Doodle props for episodes 2–9. Same rules as props.tsx: a 520 × 520 box, `at` = start frame.
import React from "react";
import { INK, MARKER, Scribble, Stroke } from "./ink";
import { Car, Label, Question } from "./props";

type P = { at: number };
const GREY = "#F4F4F5";

// ---- path helpers ----
const circ = (cx: number, cy: number, r: number) => `M${cx} ${cy - r} A${r} ${r} 0 1 1 ${cx - 0.1} ${cy - r} Z`;
const rect = (x: number, y: number, w: number, h: number) => `M${x} ${y} L${x + w} ${y} L${x + w} ${y + h} L${x} ${y + h} Z`;
const rrect = (x: number, y: number, w: number, h: number, r: number) =>
  `M${x + r} ${y} L${x + w - r} ${y} Q${x + w} ${y} ${x + w} ${y + r} L${x + w} ${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} L${x + r} ${y + h} Q${x} ${y + h} ${x} ${y + h - r} L${x} ${y + r} Q${x} ${y} ${x + r} ${y} Z`;
const arrow = (x1: number, y1: number, x2: number, y2: number) => {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const h = 22;
  return `M${x1} ${y1} L${x2} ${y2} M${x2} ${y2} L${x2 - h * Math.cos(a - 0.5)} ${y2 - h * Math.sin(a - 0.5)} M${x2} ${y2} L${x2 - h * Math.cos(a + 0.5)} ${y2 - h * Math.sin(a + 0.5)}`;
};

/** A 2×4 toy brick seen from the side, studs on top. */
const brick = (x: number, y: number, w = 140, h = 56) => {
  const stud = w / 4;
  let d = rect(x, y, w, h);
  for (let i = 0; i < 4; i++) d += " " + rect(x + i * stud + stud * 0.2, y - 14, stud * 0.6, 14);
  return d;
};

// ---- Episode 2: jeans watch pocket ----
const Jeans: React.FC<P & { mark?: boolean }> = ({ at, mark }) => (
  <>
    <Stroke d={`${rect(120, 110, 280, 44)} M120 154 L100 500 L235 500 L260 270 L285 500 L420 500 L400 154`} at={at} dur={22} width={8} fill={GREY} />
    <Stroke d="M140 154 Q150 225 215 228 M380 154 Q370 225 305 228 M260 154 L260 270" at={at + 18} dur={10} width={6} />
    <Stroke d={rect(316, 168, 48, 40)} at={at + 26} dur={6} width={6} fill={mark ? MARKER : undefined} />
    <Stroke d="M160 110 L160 154 M260 110 L260 154 M360 110 L360 154" at={at + 30} dur={6} width={5} />
    {mark ? (
      <>
        <Stroke d={arrow(470, 90, 372, 180)} at={at + 36} dur={10} width={7} color={MARKER} />
        <Label x={440} y={70} at={at + 38} color={MARKER}>watch pocket</Label>
      </>
    ) : null}
  </>
);

const Patent: React.FC<P> = ({ at }) => (
  <>
    <Stroke d={`${rect(130, 100, 260, 360)} M130 100 Q105 100 105 125 Q105 150 130 150 M390 460 Q415 460 415 435 Q415 410 390 410`} at={at} dur={20} width={8} fill={GREY} />
    <Stroke d="M170 170 L350 170 M170 210 L350 210 M170 250 L320 250 M170 290 L340 290" at={at + 16} dur={12} width={5} />
    <Label x={260} y={370} at={at + 24} size={64}>1873</Label>
    <Stroke d={circ(340, 410, 32)} at={at + 30} dur={8} width={6} fill={MARKER} />
  </>
);

const Watch: React.FC<P & { cx?: number; cy?: number; r?: number }> = ({ at, cx = 260, cy = 300, r = 120 }) => (
  <>
    <Stroke d={rect(cx - 16, cy - r - 34, 32, 28)} at={at} dur={6} width={7} />
    <Stroke d={circ(cx, cy, r)} at={at + 4} dur={16} width={9} fill="#FFFFFF" />
    <Stroke d={`M${cx} ${cy - r + 16} L${cx} ${cy - r + 34} M${cx + r - 16} ${cy} L${cx + r - 34} ${cy} M${cx} ${cy + r - 16} L${cx} ${cy + r - 34} M${cx - r + 16} ${cy} L${cx - r + 34} ${cy}`} at={at + 16} dur={8} width={6} />
    <Stroke d={`M${cx} ${cy} L${cx} ${cy - r * 0.55} M${cx} ${cy} L${cx + r * 0.42} ${cy + r * 0.2}`} at={at + 22} dur={6} width={8} color={MARKER} />
    <Stroke d={`M${cx + 16} ${cy - r - 20} Q${cx + 160} ${cy - r - 60} ${cx + 170} ${cy + 40}`} at={at + 26} dur={10} width={5} />
  </>
);

const WatchInPocket: React.FC<P> = ({ at }) => (
  <>
    <Watch at={at} cy={230} r={95} />
    <Stroke d="M100 260 L100 470 Q260 520 420 470 L420 260 Z" at={at + 30} dur={14} width={9} fill={GREY} />
    <Stroke d="M120 285 L400 285" at={at + 40} dur={8} width={4} color={MARKER} />
    <Label x={260} y={420} at={at + 42} size={44}>safe!</Label>
  </>
);

// ---- Episode 3: pen cap ----
const Cap: React.FC<P & { x?: number; y?: number; s?: number; hole?: boolean }> = ({ at, x = 210, y = 110, s = 1, hole = true }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Stroke d={`${rrect(0, 0, 100, 300, 40)}`} at={at} dur={14} width={8} fill={GREY} />
    <Stroke d="M100 40 L140 50 L140 200 L112 210" at={at + 10} dur={8} width={7} />
    {hole ? <Stroke d={circ(50, 34, 14)} at={at + 16} dur={6} width={6} fill={MARKER} /> : null}
  </g>
);

const capChewed: React.FC<P> = ({ at }) => (
  <>
    <Cap at={at} hole={false} />
    <Stroke d="M210 380 L230 400 L250 380 L270 400 L290 380 L310 400" at={at + 18} dur={8} width={7} color={MARKER} />
    <Label x={420} y={160} at={at + 24} size={50} color={MARKER}>chomp!</Label>
    <Label x={420} y={220} at={at + 30} size={50} color={MARKER}>gulp!</Label>
  </>
);

const capAir: React.FC<P> = ({ at }) => (
  <>
    <Cap at={at} />
    <Stroke d="M120 30 Q200 70 240 130 Q260 160 300 140 Q360 110 420 40" at={at + 22} dur={14} width={7} color={MARKER} />
    <Stroke d={arrow(380, 70, 430, 30)} at={at + 34} dur={6} width={7} color={MARKER} />
    <Label x={430} y={120} at={at + 36} color={MARKER} size={48}>air</Label>
  </>
);

const isoDoc: React.FC<P> = ({ at }) => (
  <>
    <Stroke d={`${rect(140, 90, 240, 330)} M330 90 L380 140 L330 140 Z`} at={at} dur={18} width={8} fill={GREY} />
    <Label x={260} y={200} at={at + 14} size={48}>ISO</Label>
    <Label x={260} y={260} at={at + 18} size={48}>11540</Label>
    <Stroke d="M190 330 L240 380 L340 290" at={at + 24} dur={10} width={12} color={MARKER} />
  </>
);

const capZoom: React.FC<P> = ({ at }) => (
  <>
    <Cap at={at} x={110} y={150} s={0.8} />
    <Stroke d={`${circ(330, 200, 110)} M408 278 L480 360`} at={at + 18} dur={16} width={9} />
    <Stroke d={circ(330, 200, 40)} at={at + 30} dur={8} width={8} fill={MARKER} />
    <Label x={330} y={420} at={at + 36} size={44}>breathing hole</Label>
  </>
);

// ---- Episode 4: onion ----
const onionPath = "M260 140 Q390 230 365 380 Q340 470 260 470 Q180 470 155 380 Q130 230 260 140 Z";
const Onion: React.FC<P> = ({ at }) => (
  <>
    <Stroke d={onionPath} at={at} dur={18} width={8} fill={GREY} />
    <Stroke d="M260 150 Q210 300 230 465 M260 150 Q310 300 290 465" at={at + 14} dur={10} width={5} />
    <Stroke d="M250 140 Q240 100 220 80 M262 138 L268 70 M272 142 Q290 100 312 86" at={at + 20} dur={8} width={6} />
    <Stroke d="M235 472 L225 500 M260 472 L260 504 M285 472 L295 500" at={at + 24} dur={6} width={5} />
  </>
);

const onionKnife: React.FC<P> = ({ at }) => (
  <>
    <Stroke d="M80 420 A130 130 0 0 1 340 420 Z" at={at} dur={16} width={8} fill={GREY} />
    <Stroke d="M120 420 A90 90 0 0 1 300 420 M160 420 A50 50 0 0 1 260 420" at={at + 12} dur={10} width={5} />
    <Stroke d="M300 220 L470 120 L490 150 L330 260 Z" at={at + 18} dur={10} width={7} fill="#FFFFFF" />
    <Stroke d="M330 260 L290 290 L270 270 L300 220" at={at + 26} dur={6} width={7} fill={INK} />
  </>
);

const onionGas: React.FC<P> = ({ at }) => (
  <>
    <Stroke d="M80 470 A130 130 0 0 1 340 470 Z" at={at} dur={14} width={8} fill={GREY} />
    <Stroke d="M150 330 Q130 290 160 260 Q190 230 170 190 M220 320 Q200 270 230 230 Q260 190 240 140 M290 330 Q270 280 300 250 Q330 220 310 180" at={at + 12} dur={18} width={7} color={MARKER} />
    <Stroke d="M330 110 Q390 70 450 110 Q390 150 330 110 Z" at={at + 28} dur={10} width={7} />
    <Stroke d={circ(390, 110, 14)} at={at + 34} dur={5} width={6} fill={INK} />
  </>
);

const eyeTears: React.FC<P> = ({ at }) => (
  <>
    <Stroke d="M90 220 Q260 90 430 220 Q260 350 90 220 Z" at={at} dur={16} width={9} fill="#FFFFFF" />
    <Stroke d={circ(260, 220, 50)} at={at + 12} dur={8} width={8} fill={INK} />
    <Stroke d="M180 330 Q160 380 180 400 Q200 380 180 330 Z M260 350 Q240 410 260 430 Q280 410 260 350 Z M340 330 Q320 380 340 400 Q360 380 340 330 Z" at={at + 22} dur={14} width={6} fill={MARKER} />
  </>
);

const fridge: React.FC<P> = ({ at }) => (
  <>
    <Stroke d={`${rrect(150, 80, 220, 420, 20)} M150 230 L370 230`} at={at} dur={18} width={8} fill={GREY} />
    <Stroke d="M340 120 L340 190 M340 270 L340 360" at={at + 14} dur={6} width={8} />
    <Stroke d="M260 290 L260 450 M190 370 L330 370 M210 320 L310 420 M310 320 L210 420" at={at + 20} dur={12} width={8} color={MARKER} />
    <Label x={430} y={150} at={at + 30} size={44}>chill!</Label>
  </>
);

// ---- Episode 6: LEGO-style bricks (generic, no brand marks) ----
const sixBricks: React.FC<P> = ({ at }) => (
  <>
    {[[60, 400], [210, 400], [360, 400], [135, 330], [285, 330], [210, 260]].map(([x, y], i) => (
      <Stroke key={i} d={brick(x, y, 120, 54)} at={at + i * 5} dur={10} width={6} fill={i % 2 ? MARKER : GREY} />
    ))}
    <Question at={at + 34} x={380} y={100} size={0.8} />
  </>
);

const playWell: React.FC<P> = ({ at }) => (
  <>
    <Stroke d="M90 120 L430 120 Q450 120 450 140 L450 300 Q450 320 430 320 L220 320 L150 390 L170 320 L110 320 Q90 320 90 300 Z" at={at} dur={18} width={8} fill="#FFFFFF" />
    <Label x={270} y={210} at={at + 14} size={58}>"play</Label>
    <Label x={270} y={280} at={at + 18} size={58} color={MARKER}>well!"</Label>
    <Stroke d="M330 440 Q330 400 370 400 Q400 400 400 430 Q400 400 430 400 Q470 400 470 440 Q470 480 400 520 Q330 480 330 440 Z" at={at + 24} dur={12} width={6} fill={MARKER} />
  </>
);

const brickClick: React.FC<P> = ({ at }) => (
  <>
    <Stroke d={brick(160, 140, 200, 70)} at={at} dur={12} width={7} fill={GREY} />
    <Label x={420} y={190} at={at + 10} size={42}>1958</Label>
    <Stroke d={arrow(260, 240, 260, 320)} at={at + 14} dur={8} width={7} color={MARKER} />
    <Stroke d={brick(160, 370, 200, 70)} at={at + 18} dur={12} width={7} fill={MARKER} />
    <Label x={420} y={420} at={at + 26} size={42}>today</Label>
    <Label x={110} y={330} at={at + 30} size={46} color={MARKER}>click!</Label>
  </>
);

const hairRuler: React.FC<P> = ({ at }) => {
  const ticks = Array.from({ length: 11 }).map((_, i) => `M${80 + i * 36} 300 L${80 + i * 36} ${i % 5 ? 330 : 350}`).join(" ");
  return (
    <>
      <Stroke d={rect(70, 300, 380, 90)} at={at} dur={14} width={8} fill={GREY} />
      <Stroke d={ticks} at={at + 10} dur={10} width={5} />
      <Stroke d="M60 200 Q160 150 260 210 Q360 270 470 190" at={at + 20} dur={12} width={4} />
      <Label x={260} y={140} at={at + 28} size={56} color={MARKER}>0.01 mm</Label>
      <Label x={360} y={260} at={at + 30} size={34}>hair</Label>
    </>
  );
};

const brickStack: React.FC<P> = ({ at }) => (
  <>
    {[0, 1, 2, 3, 4].map((i) => (
      <Stroke key={i} d={brick(170, 440 - i * 70, 180, 56)} at={at + i * 5} dur={9} width={6} fill={i % 2 ? GREY : "#FFFFFF"} />
    ))}
    <Label x={260} y={110} at={at + 30} size={54}>103 million?</Label>
  </>
);

const laptop: React.FC<P> = ({ at }) => (
  <>
    <Stroke d={`${rrect(100, 120, 320, 220, 14)} M60 380 L460 380 L420 340 L100 340 Z`} at={at} dur={18} width={8} fill={GREY} />
    <Stroke d={rect(124, 144, 272, 172)} at={at + 12} dur={8} width={5} fill="#FFFFFF" />
    <Label x={260} y={250} at={at + 18} size={44} color={MARKER}>915,103,765</Label>
    <Label x={260} y={460} at={at + 24} size={40}>ways!</Label>
  </>
);

// ---- Episode 7: Buffett ----
const moneyBag: React.FC<P> = ({ at }) => (
  <>
    <Stroke d="M210 150 L310 150 L290 190 Q420 260 400 400 Q380 480 260 480 Q140 480 120 400 Q100 260 230 190 Z" at={at} dur={20} width={8} fill={GREY} />
    <Stroke d="M220 150 Q260 110 300 150" at={at + 14} dur={6} width={7} />
    <Label x={260} y={400} at={at + 20} size={130} color={MARKER}>$</Label>
  </>
);

const stockChart: React.FC<P> = ({ at }) => (
  <>
    <Stroke d={`${rect(90, 110, 340, 300)}`} at={at} dur={14} width={8} fill="#FFFFFF" />
    <Stroke d="M120 370 L190 320 L240 340 L310 240 L360 260 L410 150" at={at + 12} dur={14} width={8} color={MARKER} />
    <Stroke d={arrow(380, 180, 412, 146)} at={at + 24} dur={4} width={8} color={MARKER} />
    <Label x={260} y={470} at={at + 26} size={50}>age 11</Label>
  </>
);

const house: React.FC<P> = ({ at }) => (
  <>
    <Stroke d="M110 260 L260 130 L410 260 M140 240 L140 460 L380 460 L380 240" at={at} dur={18} width={8} />
    <Stroke d={rect(230, 360, 60, 100)} at={at + 14} dur={6} width={6} fill={MARKER} />
    <Stroke d={`${rect(170, 290, 50, 46)} ${rect(300, 290, 50, 46)}`} at={at + 18} dur={8} width={6} />
    <Label x={260} y={110} at={at + 24} size={48}>since 1958</Label>
  </>
);

const hourglass: React.FC<P> = ({ at }) => (
  <>
    <Stroke d="M160 110 L360 110 M160 470 L360 470 M180 110 Q180 240 260 290 Q340 240 340 110 M180 470 Q180 340 260 290 Q340 340 340 470" at={at} dur={22} width={8} />
    <Stroke d="M205 160 Q260 230 315 160 Z M200 460 Q260 380 320 460 Z" at={at + 18} dur={10} width={5} fill={MARKER} />
    <Stroke d="M260 295 L260 400" at={at + 26} dur={8} width={4} color={MARKER} />
  </>
);

const growthCurve: React.FC<P> = ({ at }) => (
  <>
    <Stroke d="M90 90 L90 450 L470 450" at={at} dur={12} width={8} />
    <Stroke d="M90 440 Q300 440 360 380 Q420 310 450 100" at={at + 12} dur={16} width={9} color={MARKER} />
    <Stroke d="M300 450 L300 120" at={at + 24} dur={8} width={5} />
    <Label x={300} y={500} at={at + 28} size={40}>age 50</Label>
    <Label x={420} y={480} at={at + 30} size={34}>99%</Label>
    <Scribble x={310} y={330} w={130} h={100} at={at + 32} />
  </>
);

// ---- Episode 8: Japan ----
const japanFlag: React.FC<P> = ({ at }) => (
  <>
    <Stroke d="M120 80 L120 500" at={at} dur={8} width={9} />
    <Stroke d={rect(120, 90, 300, 200)} at={at + 6} dur={14} width={8} fill="#FFFFFF" />
    <Stroke d={circ(270, 190, 60)} at={at + 18} dur={10} width={6} fill={MARKER} />
    <Question at={at + 30} x={360} y={300} size={0.8} />
  </>
);

const islands: React.FC<P> = ({ at }) => (
  <>
    <Stroke d="M40 420 Q90 400 140 420 Q190 440 240 420 Q290 400 340 420 Q390 440 440 420 Q480 405 500 415" at={at} dur={14} width={6} />
    {[[110, 330, 50], [250, 300, 70], [390, 340, 40], [180, 380, 26], [330, 390, 22], [450, 300, 22]].map(([x, y, r], i) => (
      <Stroke key={i} d={`M${x - r} ${y + 20} Q${x} ${y - r} ${x + r} ${y + 20} Z`} at={at + 10 + i * 4} dur={8} width={6} fill={i === 1 ? MARKER : GREY} />
    ))}
    <Label x={260} y={180} at={at + 34} size={66} color={MARKER}>14,125</Label>
  </>
);

const trainClock: React.FC<P> = ({ at }) => (
  <>
    <Stroke d="M40 380 L40 290 L330 290 Q470 290 490 380 Z" at={at} dur={18} width={8} fill={GREY} />
    <Stroke d="M80 310 L300 310 L300 340 L80 340 Z M360 310 Q430 312 450 350 L360 350 Z" at={at + 12} dur={10} width={5} />
    <Stroke d="M30 410 L500 410" at={at + 16} dur={6} width={6} />
    <Stroke d={circ(390, 150, 80)} at={at + 20} dur={12} width={8} fill="#FFFFFF" />
    <Stroke d="M390 150 L390 95 M390 150 L430 170" at={at + 30} dur={5} width={7} color={MARKER} />
    <Label x={160} y={170} at={at + 32} size={48} color={MARKER}>-20 sec</Label>
  </>
);

const vending: React.FC<P> = ({ at }) => (
  <>
    <Stroke d={rrect(150, 80, 230, 420, 16)} at={at} dur={18} width={8} fill={GREY} />
    <Stroke d={rect(175, 105, 180, 220)} at={at + 12} dur={8} width={6} fill="#FFFFFF" />
    <Stroke d={[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => rrect(188 + c * 42, 120 + r * 70, 26, 52, 8)).join(" ")).join(" ")} at={at + 18} dur={14} width={4} />
    <Stroke d={`${rect(180, 400, 120, 50)} ${rect(320, 350, 34, 50)}`} at={at + 28} dur={8} width={6} fill={MARKER} />
  </>
);

const temple: React.FC<P> = ({ at }) => (
  <>
    <Stroke d="M90 220 Q260 150 430 220 L380 220 M140 220 L140 470 M380 220 L380 470" at={at} dur={16} width={8} />
    <Stroke d="M120 140 Q260 80 400 140 L350 140 L170 140 Z" at={at + 10} dur={12} width={7} fill={MARKER} />
    <Stroke d="M60 470 L460 470 M210 470 L210 330 L310 330 L310 470" at={at + 18} dur={12} width={7} />
    <Label x={260} y={60} at={at + 28} size={52}>578 AD</Label>
  </>
);

const wallet: React.FC<P> = ({ at }) => (
  <>
    <Stroke d={`${rrect(100, 200, 320, 220, 24)} M100 270 L420 270`} at={at} dur={18} width={8} fill={GREY} />
    <Stroke d={rrect(330, 290, 90, 60, 14)} at={at + 12} dur={6} width={6} fill="#FFFFFF" />
    <Stroke d={`${circ(170, 140, 40)} ${circ(270, 120, 40)}`} at={at + 18} dur={12} width={6} fill={MARKER} />
    <Label x={170} y={155} at={at + 26} size={42}>¥</Label>
    <Label x={270} y={135} at={at + 26} size={42}>¥</Label>
    <Label x={260} y={500} at={at + 30} size={44}>handed in!</Label>
  </>
);

const comments: React.FC<P> = ({ at }) => (
  <>
    <Stroke d={`${rrect(70, 120, 260, 130, 30)} M130 250 L110 300 L180 250`} at={at} dur={14} width={8} fill="#FFFFFF" />
    <Stroke d={`${rrect(200, 300, 260, 130, 30)} M400 430 L420 480 L350 430`} at={at + 12} dur={14} width={8} fill={MARKER} />
    <Label x={200} y={205} at={at + 18} size={48}>1? 2?</Label>
    <Label x={330} y={385} at={at + 24} size={48}>5!!</Label>
  </>
);

// ---- Episode 9: BMW facts (no logos) ----
const fastCar: React.FC<P> = ({ at }) => (
  <>
    <Car at={at} />
    <Stroke d="M10 210 L-60 210 M20 260 L-80 260 M10 310 L-50 310" at={at + 30} dur={8} width={7} color={MARKER} />
    <Question at={at + 34} x={300} y={-10} size={0.9} />
  </>
);

const plane: React.FC<P> = ({ at }) => (
  <>
    <Stroke d="M90 280 Q120 240 200 240 L420 250 Q470 255 470 280 Q470 305 420 310 L200 320 Q120 320 90 280 Z" at={at} dur={18} width={8} fill={GREY} />
    <Stroke d="M220 250 L160 110 L260 110 L300 250 M220 320 L160 450 L260 450 L300 315" at={at + 12} dur={14} width={7} />
    <Stroke d="M90 280 L60 280 M60 190 L60 370" at={at + 22} dur={8} width={9} color={MARKER} />
    <Label x={300} y={80} at={at + 30} size={50}>1916</Label>
  </>
);

const bavariaFlag: React.FC<P> = ({ at }) => {
  let d = "";
  for (let i = 0; i < 6; i++) d += ` M${120 + i * 50} 120 L${120 + i * 50 + 120} 360`;
  for (let i = 0; i < 6; i++) d += ` M${120 + i * 50} 360 L${120 + i * 50 + 120} 120`;
  return (
    <>
      <Stroke d="M100 80 L100 500" at={at} dur={8} width={9} />
      <Stroke d={rect(100, 100, 340, 280)} at={at + 6} dur={14} width={8} fill="#FFFFFF" />
      <g clipPath="url(#flagclip)">
        <defs>
          <clipPath id="flagclip">
            <rect x={100} y={100} width={340} height={280} />
          </clipPath>
        </defs>
        <Stroke d={d} at={at + 18} dur={14} width={5} color={MARKER} />
      </g>
      <Label x={270} y={450} at={at + 30} size={50}>Bavaria</Label>
    </>
  );
};

const fourCylinders: React.FC<P> = ({ at }) => (
  <>
    {[0, 1, 2, 3].map((i) => (
      <Stroke key={i} d={rrect(110 + i * 80, 120 + (i % 2) * 20, 70, 340 - (i % 2) * 20, 35)} at={at + i * 5} dur={12} width={7} fill={i === 1 ? MARKER : GREY} />
    ))}
    <Stroke d="M80 470 L460 470" at={at + 24} dur={6} width={7} />
    <Label x={270} y={90} at={at + 28} size={46}>Munich HQ</Label>
  </>
);

const brandFamily: React.FC<P> = ({ at }) => (
  <>
    <Stroke d="M60 320 L60 270 Q70 230 120 225 L150 190 L220 190 L250 225 Q280 232 285 270 L285 320 Z" at={at} dur={16} width={7} fill={MARKER} />
    <Stroke d={`${circ(110, 320, 24)} ${circ(235, 320, 24)}`} at={at + 12} dur={8} width={6} fill="#FFFFFF" />
    <Stroke d="M300 340 L300 220 L340 220 L360 160 L470 160 L490 220 L500 220 L500 340 Z" at={at + 14} dur={16} width={7} fill={GREY} />
    <Stroke d={`${circ(345, 340, 28)} ${circ(460, 340, 28)}`} at={at + 24} dur={8} width={6} fill="#FFFFFF" />
    <Label x={170} y={430} at={at + 28} size={46}>MINI</Label>
    <Label x={400} y={430} at={at + 30} size={40}>Rolls-Royce</Label>
  </>
);

const propellerNo: React.FC<P> = ({ at }) => (
  <>
    <Stroke d="M260 280 Q240 160 260 90 Q290 160 260 280 Q380 300 450 280 Q380 250 260 280 Q280 400 260 470 Q230 400 260 280 Q140 260 70 280 Q140 310 260 280 Z" at={at} dur={22} width={7} fill={GREY} />
    <Stroke d={circ(260, 280, 20)} at={at + 16} dur={5} width={7} fill={INK} />
    <Stroke d="M90 110 L430 450 M430 110 L90 450" at={at + 24} dur={10} width={16} color={MARKER} />
  </>
);


// ---- Episode 10: Toyota ----
const loom: React.FC<P> = ({ at }) => {
  const threads = Array.from({ length: 9 }).map((_, i) => `M${150 + i * 28} 150 L${150 + i * 28} 400`).join(" ");
  return (
    <>
      <Stroke d="M110 120 L110 470 M410 120 L410 470 M90 120 L430 120 M90 470 L430 470" at={at} dur={16} width={9} />
      <Stroke d={threads} at={at + 12} dur={12} width={4} />
      <Stroke d="M130 250 L390 250 M130 290 L390 290" at={at + 20} dur={8} width={6} color={MARKER} />
      <Stroke d="M300 330 L380 320 L400 340 L320 350 Z" at={at + 26} dur={8} width={6} fill={MARKER} />
      <Label x={260} y={90} at={at + 30} size={44}>weaving loom</Label>
    </>
  );
};

const andon: React.FC<P> = ({ at }) => (
  <>
    <Stroke d="M40 120 L480 120" at={at} dur={10} width={6} />
    <Stroke d="M330 120 L330 300" at={at + 8} dur={8} width={5} color={MARKER} />
    <Stroke d="M318 300 L342 300 L342 330 L318 330 Z" at={at + 14} dur={5} width={6} fill={MARKER} />
    <Stroke d="M40 450 L480 450 M40 480 L480 480" at={at + 16} dur={10} width={7} />
    <Stroke d="M90 450 L90 400 Q96 380 130 376 L160 350 L240 350 L270 376 Q300 382 300 410 L300 450" at={at + 22} dur={12} width={7} fill={GREY} />
    <Stroke d={`${circ(140, 442, 20)} ${circ(252, 442, 20)}`} at={at + 30} dur={6} width={6} fill="#FFFFFF" />
    <Stroke d="M60 160 L130 160 L130 230 L60 230 Z" at={at + 30} dur={8} width={6} fill={MARKER} />
    <Label x={95} y={272} at={at + 34} size={38}>STOP</Label>
  </>
);

const corolla: React.FC<P> = ({ at }) => (
  <>
    <g transform="translate(60 150) scale(0.75)">
      <Car at={at} />
    </g>
    <Label x={260} y={120} at={at + 26} size={64} color={MARKER}>50,000,000+</Label>
    <Label x={260} y={500} at={at + 32} size={44}>best-seller ever</Label>
  </>
);

const trophy: React.FC<P> = ({ at }) => (
  <>
    <Stroke d="M170 120 L350 120 L340 250 Q330 320 260 330 Q190 320 180 250 Z" at={at} dur={16} width={8} fill={MARKER} />
    <Stroke d="M175 150 Q110 150 120 210 Q130 250 182 255 M345 150 Q410 150 400 210 Q390 250 338 255" at={at + 12} dur={10} width={7} />
    <Stroke d="M260 330 L260 400 M200 400 L320 400 L330 450 L190 450 Z" at={at + 18} dur={10} width={8} fill={GREY} />
    <Label x={260} y={250} at={at + 24} size={70}>#1</Label>
    <Label x={260} y={510} at={at + 30} size={44}>6 years in a row</Label>
  </>
);

/** トヨタ written stroke by stroke, with stroke numbers 1–8. */
const katakana: React.FC<P> = ({ at }) => {
  const strokes = [
    "M100 150 L100 340", "M106 225 L160 260",
    "M200 165 L310 165 L310 330", "M215 248 L310 248", "M200 330 L310 330",
    "M405 150 Q392 200 350 235", "M398 175 L485 175 Q472 270 378 340", "M408 240 L458 276",
  ];
  const nums: [number, number][] = [[78, 160], [168, 248], [190, 150], [212, 240], [190, 360], [372, 160], [492, 168], [462, 300]];
  return (
    <>
      {strokes.map((d, i) => (
        <Stroke key={i} d={d} at={at + i * 6} dur={7} width={14} />
      ))}
      {nums.map(([x, y], i) => (
        <Label key={i} x={x} y={y} at={at + i * 6 + 4} size={38} color={MARKER}>{String(i + 1)}</Label>
      ))}
      <Label x={260} y={440} at={at + 52} size={56} color={MARKER}>8 strokes = lucky!</Label>
    </>
  );
};


// ---- Episode 11: Walkman ----
/** A generic portable cassette player, front view. Body spans x 150–390, y 170–490. */
const Player: React.FC<P & { buttons?: boolean; hotline?: boolean }> = ({ at, buttons = true, hotline }) => (
  <>
    <Stroke d={rrect(150, 170, 240, 320, 22)} at={at} dur={18} width={8} fill={GREY} />
    <Stroke d={rrect(175, 200, 190, 120, 10)} at={at + 12} dur={8} width={6} fill="#FFFFFF" />
    <Stroke d={`${circ(225, 258, 26)} ${circ(315, 258, 26)}`} at={at + 18} dur={8} width={6} />
    <Stroke d={`${circ(225, 258, 7)} ${circ(315, 258, 7)} M225 284 L315 284`} at={at + 24} dur={6} width={5} />
    <Stroke d="M180 360 L360 360 M180 395 L300 395" at={at + 26} dur={6} width={5} />
    {buttons ? (
      <Stroke d={`${rect(172, 140, 40, 30)} ${rect(222, 140, 40, 30)} ${rect(272, 140, 40, 30)}`} at={at + 14} dur={8} width={6} fill="#FFFFFF" />
    ) : null}
    {buttons ? <Stroke d={rect(322, 140, 40, 30)} at={at + 20} dur={4} width={6} fill={MARKER} /> : null}
    {hotline ? <Stroke d={circ(330, 440, 26)} at={at + 30} dur={8} width={7} fill={MARKER} /> : null}
  </>
);

const note = (x: number, y: number) => `${circ(x, y, 15)} M${x + 15} ${y} L${x + 15} ${y - 68} Q${x + 40} ${y - 58} ${x + 44} ${y - 36}`;

const headphones = (x: number, y: number) =>
  `M${x - 46} ${y + 20} Q${x - 46} ${y - 52} ${x} ${y - 52} Q${x + 46} ${y - 52} ${x + 46} ${y + 20} ${rrect(x - 60, y + 4, 26, 44, 10)} ${rrect(x + 34, y + 4, 26, 44, 10)}`;

const walkman: React.FC<P> = ({ at }) => (
  <>
    <Player at={at} />
    <Stroke d={`M362 140 Q380 70 440 90 ${headphones(450, 150)}`} at={at + 28} dur={14} width={6} />
    <Question at={at + 34} x={30} y={40} size={0.8} />
  </>
);

const operaPlane: React.FC<P> = ({ at }) => (
  <>
    <g transform="translate(70 140) scale(0.75)">
      <Stroke d="M90 280 Q120 240 200 240 L420 250 Q470 255 470 280 Q470 305 420 310 L200 320 Q120 320 90 280 Z" at={at} dur={18} width={8} fill={GREY} />
      <Stroke d="M220 250 L160 110 L260 110 L300 250 M220 320 L160 450 L260 450 L300 315" at={at + 12} dur={14} width={7} />
      <Stroke d="M330 265 L345 265 M365 265 L380 265 M400 265 L415 265" at={at + 20} dur={6} width={7} />
    </g>
    <Stroke d={`${note(110, 150)} ${note(250, 105)} ${note(400, 140)}`} at={at + 24} dur={14} width={6} color={MARKER} />
    <Stroke d={`${circ(110, 150, 15)} ${circ(250, 105, 15)} ${circ(400, 140, 15)}`} at={at + 30} dur={4} width={6} color={MARKER} fill={MARKER} />
    <Label x={260} y={520} at={at + 36} size={46}>opera on flights</Label>
  </>
);

const twoJacks: React.FC<P> = ({ at }) => (
  <>
    <Player at={at} buttons={false} />
    <Stroke d={`${circ(205, 152, 14)} ${circ(335, 152, 14)}`} at={at + 18} dur={6} width={7} fill={MARKER} />
    <Stroke d={`M205 138 Q180 40 110 110 ${headphones(90, 150)}`} at={at + 24} dur={14} width={6} />
    <Stroke d={`M335 138 Q360 40 430 110 ${headphones(450, 150)}`} at={at + 28} dur={14} width={6} />
  </>
);

const hotline: React.FC<P> = ({ at }) => (
  <>
    <Player at={at} hotline />
    <Stroke d={arrow(80, 330, 296, 432)} at={at + 36} dur={10} width={7} color={MARKER} />
    <Label x={68} y={290} at={at + 40} size={40} color={MARKER}>hotline</Label>
    <Stroke d={`${rrect(330, 30, 170, 90, 30)} M370 120 L360 150 L400 120`} at={at + 44} dur={10} width={6} fill="#FFFFFF" />
    <Label x={415} y={90} at={at + 50} size={46}>Hey!</Label>
  </>
);

const nameTags: React.FC<P> = ({ at }) => {
  const tags: [string, string, number][] = [["USA", "Soundabout", 70], ["UK", "Stowaway", 210], ["Sweden", "Freestyle", 350]];
  return (
    <>
      {tags.map(([country, name, y], i) => (
        <React.Fragment key={name}>
          <Stroke d={rrect(60, y, 400, 115, 22)} at={at + i * 10} dur={12} width={7} fill={i === 0 ? MARKER : GREY} />
          <Label x={84} y={y + 34} at={at + i * 10 + 8} size={26} anchor="start">{country}</Label>
          <Label x={260} y={y + 92} at={at + i * 10 + 10} size={50}>{name}</Label>
        </React.Fragment>
      ))}
    </>
  );
};

const tapeStack: React.FC<P> = ({ at }) => (
  <>
    <Stroke d={rrect(150, 150, 300, 190, 16)} at={at} dur={10} width={6} fill="#FFFFFF" />
    <Stroke d={rrect(130, 175, 300, 190, 16)} at={at + 6} dur={10} width={6} fill="#FFFFFF" />
    <Stroke d={rrect(110, 200, 300, 190, 16)} at={at + 12} dur={14} width={8} fill={GREY} />
    <Stroke d={rect(135, 220, 250, 40)} at={at + 22} dur={6} width={5} fill={MARKER} />
    <Stroke d={`${rrect(175, 280, 170, 60, 10)} ${circ(215, 310, 18)} ${circ(305, 310, 18)}`} at={at + 26} dur={10} width={5} fill="#FFFFFF" />
    <Stroke d="M170 390 L190 355 L330 355 L350 390" at={at + 32} dur={6} width={6} />
    <Label x={260} y={110} at={at + 36} size={64} color={MARKER}>200,000,000+</Label>
    <Label x={260} y={460} at={at + 42} size={44}>cassette players</Label>
  </>
);


// ---- Episode 12: iPod ----
/** A generic white pocket music player with a wheel. Body spans x 180–340, y 140–440 at scale 1. */
const Pod: React.FC<P & { x?: number; y?: number; s?: number }> = ({ at, x = 0, y = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Stroke d={rrect(180, 140, 160, 300, 22)} at={at} dur={16} width={8} fill="#FFFFFF" />
    <Stroke d={rrect(200, 162, 120, 96, 8)} at={at + 10} dur={8} width={6} fill={GREY} />
    <Stroke d={circ(260, 352, 56)} at={at + 14} dur={10} width={7} />
    <Stroke d={circ(260, 352, 20)} at={at + 20} dur={5} width={6} fill={MARKER} />
    <Stroke d="M214 190 L296 190 M214 214 L276 214 M214 236 L286 236" at={at + 22} dur={6} width={4} />
  </g>
);

const ipod: React.FC<P> = ({ at }) => (
  <>
    <Pod at={at} />
    <Stroke d="M220 440 Q200 500 130 470 M300 440 Q320 500 390 470" at={at + 26} dur={10} width={5} />
    <Stroke d={`${circ(125, 466, 14)} ${circ(395, 466, 14)}`} at={at + 32} dur={5} width={6} fill="#FFFFFF" />
    <Question at={at + 34} x={360} y={60} size={0.8} />
  </>
);

const podSongs: React.FC<P> = ({ at }) => (
  <>
    <Pod at={at} x={30} y={40} s={0.85} />
    <Stroke d={`${note(110, 200)} ${note(400, 170)} ${note(430, 330)}`} at={at + 22} dur={14} width={6} color={MARKER} />
    <Stroke d={`${circ(110, 200, 15)} ${circ(400, 170, 15)} ${circ(430, 330, 15)}`} at={at + 28} dur={4} width={6} color={MARKER} fill={MARKER} />
    <Label x={260} y={505} at={at + 34} size={58} color={MARKER}>1,000 songs</Label>
  </>
);

const macOnly: React.FC<P> = ({ at }) => (
  <>
    <Stroke d={`${rrect(40, 110, 270, 200, 16)} M140 310 L130 370 M210 310 L220 370 M100 370 L250 370`} at={at} dur={18} width={8} fill={GREY} />
    <Stroke d={rect(62, 132, 226, 150)} at={at + 12} dur={8} width={5} fill="#FFFFFF" />
    <Pod at={at + 10} x={270} y={150} s={0.6} />
    <Stroke d="M290 300 Q330 420 426 414" at={at + 26} dur={10} width={6} color={MARKER} />
    <Stroke d={`M60 400 L200 400 L230 440 L200 480 L60 480 Z ${circ(205, 440, 7)}`} at={at + 30} dur={10} width={6} fill={MARKER} />
    <Label x={128} y={457} at={at + 36} size={44}>$399</Label>
    <Label x={175} y={220} at={at + 36} size={40}>Mac only</Label>
  </>
);

const hardDrive: React.FC<P> = ({ at }) => (
  <>
    <Stroke d={rrect(120, 120, 280, 330, 20)} at={at} dur={16} width={8} fill={GREY} />
    <Stroke d={circ(260, 270, 110)} at={at + 10} dur={14} width={7} fill="#FFFFFF" />
    <Stroke d={`${circ(260, 270, 22)} ${circ(260, 270, 70)}`} at={at + 18} dur={8} width={5} />
    <Stroke d="M370 410 L300 310" at={at + 24} dur={6} width={12} color={MARKER} />
    <Stroke d={`${arrow(260, 485, 400, 485)} ${arrow(260, 485, 120, 485)}`} at={at + 30} dur={8} width={6} color={MARKER} />
    <Label x={260} y={90} at={at + 34} size={56} color={MARKER}>1.8 inches</Label>
  </>
);

const podStack: React.FC<P> = ({ at }) => (
  <>
    {[-2, -1, 0, 1, 2].map((k, i) => (
      <g key={k} transform={`rotate(${k * 15} 260 560)`}>
        <Pod at={at + i * 4} x={104} y={110} s={0.6} />
      </g>
    ))}
    <Label x={260} y={110} at={at + 30} size={64} color={MARKER}>400,000,000+</Label>
    <Label x={260} y={505} at={at + 36} size={44}>iPods sold</Label>
  </>
);

const spacePod: React.FC<P> = ({ at }) => (
  <>
    <Stroke d={`M40 300 L300 300 ${circ(370, 300, 90)}`} at={at} dur={18} width={8} fill={GREY} />
    <Stroke d={`M40 300 L40 260 L120 260 L120 340 L40 340 Z M300 300 L300 240`} at={at + 10} dur={10} width={6} />
    <Stroke d={rect(330, 340, 80, 40)} at={at + 16} dur={6} width={6} fill={INK} />
    <Stroke d={circ(200, 440, 42)} at={at + 22} dur={10} width={7} fill={MARKER} />
    <Stroke d={arrow(250, 430, 345, 390)} at={at + 30} dur={8} width={6} color={MARKER} />
    <Label x={90} y={455} at={at + 34} size={52}>pod</Label>
    <Label x={260} y={120} at={at + 38} size={50} color={MARKER}>"pod bay doors"</Label>
    {[[70, 180], [460, 160], [200, 200], [470, 470]].map(([x, y], i) => (
      <Stroke key={i} d={`M${x - 10} ${y} L${x + 10} ${y} M${x} ${y - 10} L${x} ${y + 10}`} at={at + 40 + i * 2} dur={4} width={5} />
    ))}
  </>
);


// ---- Episode 13: Starbucks (generic drawings, no logos) ----
/** A takeaway coffee cup with lid and sleeve. Base width ~ 2*w at the top. */
const cupPath = (cx: number, top: number, h: number, w: number) => {
  const bw = w * 0.78;
  return `M${cx - w} ${top} L${cx - bw} ${top + h} L${cx + bw} ${top + h} L${cx + w} ${top}`;
};
const Cup: React.FC<P & { cx?: number; top?: number; h?: number; w?: number; sleeve?: boolean; fill?: string }> = ({ at, cx = 260, top = 170, h = 280, w = 100, sleeve = true, fill = "#FFFFFF" }) => (
  <>
    <Stroke d={`${cupPath(cx, top, h, w)} Z`} at={at} dur={14} width={8} fill={fill} />
    <Stroke d={`${rrect(cx - w - 14, top - 34, (w + 14) * 2, 34, 10)} ${rect(cx - w * 0.6, top - 52, w * 1.2, 18)}`} at={at + 10} dur={8} width={7} fill={GREY} />
    {sleeve ? <Stroke d={`M${cx - w * 0.93} ${top + h * 0.3} L${cx + w * 0.93} ${top + h * 0.3} L${cx + w * 0.88} ${top + h * 0.6} L${cx - w * 0.88} ${top + h * 0.6} Z`} at={at + 16} dur={8} width={6} fill={MARKER} /> : null}
  </>
);

const coffeeCup: React.FC<P> = ({ at }) => (
  <>
    <Cup at={at} />
    <Stroke d="M225 110 Q205 80 225 50 Q245 20 225 -5 M290 110 Q270 80 290 50 Q310 20 290 -5" at={at + 22} dur={12} width={6} />
    <Question at={at + 30} x={370} y={90} size={0.8} />
  </>
);

const bean = (x: number, y: number, r = 18) => `M${x} ${y - r} Q${x + r * 1.2} ${y} ${x} ${y + r} Q${x - r * 1.2} ${y} ${x} ${y - r} Z M${x} ${y - r * 0.7} Q${x - r * 0.3} ${y} ${x} ${y + r * 0.7}`;

const beansOnly: React.FC<P> = ({ at }) => (
  <>
    <Stroke d="M90 200 L110 470 L320 470 L340 200 Q300 170 215 170 Q130 170 90 200 Z" at={at} dur={16} width={8} fill={GREY} />
    <Stroke d="M120 200 L310 200" at={at + 10} dur={5} width={6} />
    <Label x={215} y={350} at={at + 14} size={52}>BEANS</Label>
    <Stroke d={[bean(150, 150), bean(200, 135), bean(250, 150), bean(300, 140), bean(175, 105)].join(" ")} at={at + 18} dur={12} width={5} fill={MARKER} />
    <g transform="translate(305 110) scale(0.42)"><Cup at={at + 24} sleeve={false} /></g>
    <Stroke d="M345 140 L485 300 M485 140 L345 300" at={at + 36} dur={8} width={12} color={MARKER} />
    <Label x={260} y={530} at={at + 40} size={44}>no drinks!</Label>
  </>
);

const sirenBook: React.FC<P> = ({ at }) => (
  <>
    <Stroke d="M260 170 Q170 130 60 160 L60 460 Q170 430 260 470 Q350 430 460 460 L460 160 Q350 130 260 170 Z M260 170 L260 470" at={at} dur={18} width={8} fill="#FFFFFF" />
    <Stroke d="M90 220 L230 220 M90 260 L210 260 M90 300 L225 300 M90 340 L200 340 M90 380 L220 380" at={at + 14} dur={10} width={4} />
    <Stroke d={circ(360, 215, 22)} at={at + 18} dur={6} width={6} />
    <Stroke d="M360 237 L360 320 M360 262 L310 288 M360 262 L410 288" at={at + 22} dur={8} width={6} />
    <Stroke d="M360 320 Q295 365 300 272 M300 272 L280 254 M300 272 L320 252 M360 320 Q425 365 420 272 M420 272 L400 252 M420 272 L440 254" at={at + 26} dur={12} width={7} color={MARKER} />
    <Stroke d="M290 430 Q310 415 330 430 Q350 445 370 430 Q390 415 410 430" at={at + 30} dur={8} width={5} />
    <Label x={260} y={110} at={at + 34} size={50} color={MARKER}>twin tails</Label>
  </>
);

const ventiCup: React.FC<P> = ({ at }) => (
  <>
    <Cup at={at} top={170} h={300} w={110} sleeve={false} />
    <Label x={260} y={360} at={at + 20} size={120} color={MARKER}>20</Label>
    <Label x={260} y={95} at={at + 28} size={50}>venti = twenty</Label>
  </>
);

const shortCup: React.FC<P> = ({ at }) => (
  <>
    <Cup at={at} cx={400} top={170} h={300} w={80} sleeve={false} />
    <Cup at={at + 6} cx={245} top={230} h={240} w={68} sleeve={false} />
    <Cup at={at + 12} cx={105} top={310} h={160} w={55} sleeve={false} fill={MARKER} />
    <Label x={105} y={420} at={at + 28} size={34}>8 oz</Label>
    <Label x={105} y={220} at={at + 32} size={42} color={MARKER}>secret!</Label>
    <Label x={245} y={380} at={at + 30} size={32}>tall</Label>
    <Label x={400} y={350} at={at + 30} size={32}>grande</Label>
  </>
);

const pequod: React.FC<P> = ({ at }) => (
  <>
    <Stroke d="M60 330 L460 330 L410 410 L110 410 Z" at={at} dur={14} width={8} fill={GREY} />
    <Stroke d="M200 330 L200 110 M320 330 L320 140" at={at + 10} dur={8} width={7} />
    <Stroke d="M205 120 Q280 170 205 230 Z M325 150 Q395 195 325 250 Z" at={at + 14} dur={12} width={6} fill="#FFFFFF" />
    <Stroke d="M30 440 Q80 420 130 440 Q180 460 230 440 Q280 420 330 440 Q380 460 430 440 Q470 425 500 440" at={at + 20} dur={10} width={6} />
    <Label x={260} y={385} at={at + 26} size={44}>PEQUOD</Label>
    <Label x={260} y={530} at={at + 36} size={44} color={MARKER}>almost the name!</Label>
  </>
);


// ---- Episode 14: first electric cars ----
const spokeWheel = (x: number, y: number, r: number) =>
  `${circ(x, y, r)} ${circ(x, y, r * 0.18)} M${x - r} ${y} L${x + r} ${y} M${x} ${y - r} L${x} ${y + r} M${x - r * 0.7} ${y - r * 0.7} L${x + r * 0.7} ${y + r * 0.7} M${x + r * 0.7} ${y - r * 0.7} L${x - r * 0.7} ${y + r * 0.7}`;
const bolt = (x: number, y: number, s = 1) =>
  `M${x + 10 * s} ${y - 40 * s} L${x - 18 * s} ${y + 4 * s} L${x + 2 * s} ${y + 4 * s} L${x - 10 * s} ${y + 40 * s} L${x + 20 * s} ${y - 6 * s} L${x} ${y - 6 * s} Z`;

/** Old horseless carriage: box body, bench, big rear wheel, smaller front wheel. */
const Carriage: React.FC<P & { x?: number; y?: number; s?: number; body?: string }> = ({ at, x = 0, y = 0, s = 1, body = GREY }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Stroke d={`${rrect(110, 230, 300, 120, 14)} M150 230 L170 160 L300 160 L310 230`} at={at} dur={16} width={8} fill={body} />
    <Stroke d="M380 230 L420 170 L450 170" at={at + 10} dur={6} width={7} />
    <Stroke d={`${spokeWheel(170, 380, 62)} ${spokeWheel(370, 395, 48)}`} at={at + 12} dur={14} width={6} fill="#FFFFFF" />
  </g>
);

const evHook: React.FC<P> = ({ at }) => (
  <>
    <Carriage at={at} y={20} />
    <Stroke d={bolt(260, 310, 1.1)} at={at + 26} dur={8} width={6} fill={MARKER} />
    <Question at={at + 34} x={360} y={10} size={0.8} />
  </>
);

const carriage1830: React.FC<P> = ({ at }) => (
  <>
    <Carriage at={at} y={30} />
    <Stroke d={`${rect(200, 290, 120, 60)} M225 290 L225 276 L245 276 L245 290 M275 290 L275 276 L295 276 L295 290`} at={at + 22} dur={10} width={6} fill={MARKER} />
    <Label x={260} y={330} at={at + 30} size={30}>+  -</Label>
    <Label x={260} y={110} at={at + 34} size={64} color={MARKER}>1830s</Label>
  </>
);

const oneInThree: React.FC<P> = ({ at }) => (
  <>
    {[0, 1, 2].map((i) => (
      <Carriage key={i} at={at + i * 6} x={-25 + i * 150} y={190} s={0.4} body={i === 1 ? MARKER : GREY} />
    ))}
    <Stroke d={bolt(260, 170, 0.9)} at={at + 30} dur={8} width={6} fill={MARKER} />
    <Label x={260} y={450} at={at + 36} size={72} color={MARKER}>1 in 3</Label>
    <Label x={260} y={515} at={at + 40} size={40}>cars in 1900</Label>
  </>
);

const evTaxi: React.FC<P> = ({ at }) => (
  <>
    <Carriage at={at} y={40} />
    <Stroke d={rrect(185, 140, 120, 44, 10)} at={at + 20} dur={8} width={6} fill={MARKER} />
    <Label x={245} y={172} at={at + 26} size={32}>TAXI</Label>
    <Stroke d={bolt(260, 330, 0.9)} at={at + 28} dur={8} width={6} fill="#FFFFFF" />
    <Label x={260} y={95} at={at + 34} size={56} color={MARKER}>New York 1897</Label>
  </>
);

const p1Car: React.FC<P> = ({ at }) => (
  <>
    <Carriage at={at} y={40} />
    <Stroke d={rrect(210, 300, 100, 50, 8)} at={at + 20} dur={6} width={6} fill="#FFFFFF" />
    <Label x={260} y={338} at={at + 26} size={38}>P1</Label>
    <Stroke d={bolt(90, 190, 1)} at={at + 28} dur={8} width={6} fill={MARKER} />
    <Label x={260} y={110} at={at + 34} size={64} color={MARKER}>1898</Label>
  </>
);

const torpedoCar: React.FC<P> = ({ at }) => (
  <>
    <Stroke d="M110 300 Q130 230 260 230 Q420 230 470 300 Q420 340 260 340 Q130 340 110 300 Z" at={at} dur={16} width={8} fill={GREY} />
    <Stroke d={`M235 230 L245 195 L285 195 ${circ(265, 180, 18)}`} at={at + 10} dur={8} width={6} />
    <Stroke d={`${spokeWheel(170, 360, 42)} ${spokeWheel(380, 360, 42)}`} at={at + 14} dur={12} width={6} fill="#FFFFFF" />
    <Stroke d="M20 250 L80 250 M10 300 L85 300 M30 350 L80 350" at={at + 22} dur={8} width={7} color={MARKER} />
    <Stroke d={bolt(330, 285, 0.7)} at={at + 26} dur={6} width={5} fill={MARKER} />
    <Label x={260} y={110} at={at + 30} size={64} color={MARKER}>100+ km/h</Label>
    <Label x={260} y={480} at={at + 36} size={46}>1899</Label>
  </>
);


// ---- Episode 15: Ford (generic drawings, no logos) ----
const fordHook: React.FC<P> = ({ at }) => (
  <>
    <Carriage at={at} y={30} />
    <Question at={at + 32} x={360} y={10} size={0.8} />
  </>
);

const shedWall: React.FC<P> = ({ at }) => (
  <>
    <Stroke d="M40 470 L40 200 L200 110 L360 200 L360 470" at={at} dur={16} width={8} fill={GREY} />
    <Stroke d="M40 250 L360 250 M40 300 L140 300 M40 350 L130 350 M40 400 L135 400 M120 250 L120 300 M80 300 L80 350 M110 350 L110 400" at={at + 10} dur={10} width={4} />
    <Stroke d="M150 470 L140 380 L170 330 L160 290 L250 280 L290 320 L280 380 L300 470 Z" at={at + 16} dur={10} width={6} fill="#FFFFFF" />
    <Stroke d={`${circ(230, 440, 34)} ${circ(370, 440, 34)} M230 440 L300 390 L370 440 M300 390 L300 350 L330 350`} at={at + 22} dur={12} width={6} />
    <Stroke d="M400 470 L460 320 M445 335 Q500 315 495 370 L462 330 Z" at={at + 30} dur={8} width={8} color={MARKER} fill={MARKER} />
    <Stroke d="M290 300 L320 280 M300 330 L335 330 M290 360 L320 380" at={at + 36} dur={5} width={5} color={MARKER} />
  </>
);

const assemblyLine: React.FC<P> = ({ at }) => (
  <>
    <Stroke d={`${rrect(30, 350, 460, 40, 20)} ${circ(60, 370, 12)} ${circ(160, 370, 12)} ${circ(260, 370, 12)} ${circ(360, 370, 12)} ${circ(460, 370, 12)}`} at={at} dur={14} width={6} />
    {[0, 1, 2].map((i) => (
      <Stroke key={i} d={`${rrect(55 + i * 150, 290, 110, 50, 10)} M75 ${290} L90 260 L140 260 L150 290`.replace(/M75 /, `M${75 + i * 150} `).replace(/L90 /, `L${90 + i * 150} `).replace(/L140 /, `L${140 + i * 150} `).replace(/L150 290/, `L${150 + i * 150} 290`)} at={at + 8 + i * 4} dur={10} width={6} fill={i === 1 ? MARKER : GREY} />
    ))}
    <Stroke d={arrow(60, 440, 460, 440)} at={at + 24} dur={8} width={6} color={MARKER} />
    <Label x={260} y={110} at={at + 28} size={40}>12½ hours</Label>
    <Stroke d="M165 98 L355 98" at={at + 32} dur={4} width={8} color={MARKER} />
    <Label x={260} y={210} at={at + 34} size={72} color={MARKER}>93 min</Label>
  </>
);

const fiveDollar: React.FC<P> = ({ at }) => (
  <>
    <Stroke d={rrect(60, 180, 400, 200, 16)} at={at} dur={14} width={8} fill={GREY} />
    <Stroke d={`${rrect(80, 200, 360, 160, 10)} ${circ(260, 280, 55)}`} at={at + 10} dur={12} width={5} fill="#FFFFFF" />
    <Label x={260} y={305} at={at + 18} size={72} color={MARKER}>$5</Label>
    <Label x={120} y={240} at={at + 22} size={30}>5</Label>
    <Label x={400} y={350} at={at + 22} size={30}>5</Label>
    <Label x={260} y={130} at={at + 26} size={60} color={MARKER}>pay x2</Label>
    <Label x={260} y={460} at={at + 32} size={46}>1914</Label>
  </>
);

const truck49: React.FC<P> = ({ at }) => (
  <>
    <Stroke d="M40 360 L40 290 L250 290 L250 210 L360 210 L410 290 L480 300 L480 360 Z" at={at} dur={18} width={8} fill={GREY} />
    <Stroke d="M265 225 L345 225 L385 285 L265 285 Z" at={at + 12} dur={8} width={6} fill="#FFFFFF" />
    <Stroke d={`${circ(130, 370, 42)} ${circ(390, 370, 42)} ${circ(130, 370, 14)} ${circ(390, 370, 14)}`} at={at + 16} dur={12} width={7} fill="#FFFFFF" />
    <Stroke d="M60 300 L230 300" at={at + 22} dur={4} width={5} />
    <Label x={260} y={130} at={at + 26} size={72} color={MARKER}>49 years</Label>
    <Label x={260} y={480} at={at + 32} size={42}>America's #1 truck</Label>
  </>
);

const charcoal: React.FC<P> = ({ at }) => (
  <>
    <Stroke d={`${rect(40, 150, 150, 26)} ${rect(55, 190, 150, 26)} ${rect(35, 230, 150, 26)}`} at={at} dur={12} width={6} fill={GREY} />
    <Label x={120} y={300} at={at + 10} size={36}>wood scraps</Label>
    <Stroke d={arrow(205, 210, 255, 210)} at={at + 14} dur={8} width={7} color={MARKER} />
    <g transform="translate(-50 0)">
    <Stroke d="M310 250 Q330 380 410 380 Q490 380 510 250 Z M300 250 L520 250" at={at + 18} dur={14} width={8} fill={GREY} />
    <Stroke d="M360 380 L330 480 M460 380 L490 480 M410 380 L410 480" at={at + 26} dur={8} width={7} />
    <Stroke d={`${rrect(330, 220, 40, 30, 12)} ${rrect(380, 215, 40, 34, 12)} ${rrect(430, 220, 40, 30, 12)} ${rrect(355, 195, 40, 30, 12)} ${rrect(410, 195, 40, 30, 12)}`} at={at + 30} dur={10} width={5} fill={INK} />
    <Stroke d="M370 170 Q355 140 370 110 M420 170 Q405 140 420 110 M470 170 Q455 140 470 110" at={at + 38} dur={8} width={5} color={MARKER} />
    <Label x={410} y={80} at={at + 40} size={44} color={MARKER}>charcoal!</Label>
    </g>
  </>
);


// ---- Episode 16: Volkswagen (generic drawings, no logos or car designs) ----
/** A plain generic hatchback in side view. Spans x 60–460, y 230–410 at scale 1. */
const Hatch: React.FC<P & { x?: number; y?: number; s?: number; body?: string }> = ({ at, x = 0, y = 0, s = 1, body = GREY }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Stroke d="M60 370 L60 310 Q70 290 130 285 L180 235 L340 235 L400 290 Q450 295 460 320 L460 370 Z" at={at} dur={16} width={8} fill={body} />
    <Stroke d="M195 250 L250 250 L250 288 L160 288 Z M270 250 L330 250 L375 288 L270 288 Z" at={at + 10} dur={8} width={6} fill="#FFFFFF" />
    <Stroke d={`${circ(140, 375, 36)} ${circ(380, 375, 36)} ${circ(140, 375, 12)} ${circ(380, 375, 12)}`} at={at + 14} dur={10} width={7} fill="#FFFFFF" />
  </g>
);

const vwHook: React.FC<P> = ({ at }) => (
  <>
    <Hatch at={at} y={20} />
    <Question at={at + 30} x={360} y={20} size={0.8} />
  </>
);

const peoplesCar: React.FC<P> = ({ at }) => (
  <>
    <Hatch at={at} x={60} y={110} s={0.75} />
    {[90, 160, 230].map((x, i) => (
      <Stroke key={x} d={`${circ(x, 150, 18)} M${x} 168 L${x} 220 M${x} 185 L${x - 20} 205 M${x} 185 L${x + 20} 205 M${x} 220 L${x - 16} 255 M${x} 220 L${x + 16} 255`} at={at + 18 + i * 4} dur={8} width={5} />
    ))}
    <Label x={160} y={100} at={at + 30} size={40} color={MARKER}>Volks = people</Label>
    <Label x={330} y={520} at={at + 36} size={40} color={MARKER}>Wagen = car</Label>
  </>
);

const timeline65: React.FC<P> = ({ at }) => (
  <>
    <Stroke d="M50 300 L470 300" at={at} dur={12} width={8} />
    <Stroke d={`${circ(70, 300, 18)} ${circ(450, 300, 18)}`} at={at + 8} dur={6} width={7} fill={MARKER} />
    <Label x={70} y={370} at={at + 14} size={48}>1938</Label>
    <Label x={450} y={370} at={at + 16} size={48}>2003</Label>
    <Stroke d="M90 260 Q260 150 430 260" at={at + 20} dur={10} width={6} color={MARKER} />
    <Label x={260} y={170} at={at + 26} size={76} color={MARKER}>65 years</Label>
    <Label x={260} y={460} at={at + 32} size={40}>of one car model!</Label>
  </>
);

const millionCars: React.FC<P> = ({ at }) => (
  <>
    {[0, 1, 2, 3].map((r) =>
      [0, 1, 2, 3].map((c) => (
        <Stroke key={`${r}-${c}`} d={`M${70 + c * 100} ${250 + r * 55} Q${70 + c * 100} ${222 + r * 55} ${110 + c * 100} ${222 + r * 55} Q${150 + c * 100} ${222 + r * 55} ${150 + c * 100} ${250 + r * 55} Z ${circ(88 + c * 100, 252 + r * 55, 8)} ${circ(132 + c * 100, 252 + r * 55, 8)}`} at={at + (r * 4 + c) * 2} dur={6} width={4} fill={(r + c) % 5 === 0 ? MARKER : GREY} />
      ))
    )}
    <Label x={260} y={150} at={at + 34} size={74} color={MARKER}>21.5 million</Label>
    <Label x={260} y={500} at={at + 40} size={40}>original Beetles</Label>
  </>
);

const vwBrands: React.FC<P> = ({ at }) => {
  const rows: [string, number][] = [["Lamborghini", 110], ["Bentley", 230], ["Ducati", 350]];
  return (
    <>
      {rows.map(([name, y], i) => (
        <React.Fragment key={name}>
          <Stroke d={rrect(80, y, 360, 95, 22)} at={at + i * 10} dur={12} width={7} fill={i === 2 ? MARKER : GREY} />
          <Label x={260} y={y + 62} at={at + i * 10 + 8} size={50}>{name}</Label>
        </React.Fragment>
      ))}
      <Label x={260} y={70} at={at + 34} size={40} color={MARKER}>all VW family!</Label>
    </>
  );
};

const vwSausage: React.FC<P> = ({ at }) => (
  <>
    <Stroke d="M60 330 Q60 280 120 280 L330 280 Q390 280 390 330 Q390 380 330 380 L120 380 Q60 380 60 330 Z" at={at} dur={16} width={8} fill={MARKER} />
    <Stroke d="M130 300 Q150 330 130 360 M210 300 Q230 330 210 360 M290 300 Q310 330 290 360" at={at + 12} dur={8} width={5} />
    <Stroke d="M420 230 L420 200 L450 200 L450 230 L470 250 L470 400 L400 400 L400 250 Z" at={at + 18} dur={12} width={7} fill="#FFFFFF" />
    <Stroke d="M402 300 L468 300 L468 360 L402 360" at={at + 24} dur={6} width={5} fill={MARKER} />
    <Stroke d={`${rrect(80, 130, 330, 80, 14)} ${circ(100, 170, 7)} M100 170 L70 240`} at={at + 28} dur={10} width={6} fill="#FFFFFF" />
    <Label x={258} y={182} at={at + 34} size={36}>199 398 500 A</Label>
    <Label x={225} y={470} at={at + 40} size={44} color={MARKER}>part number!</Label>
  </>
);


// ---- Episode 17: Thailand (generic drawings, no logos) ----
const elephant = `M120 380 L120 300 Q120 220 210 210 Q300 205 330 250 Q360 240 380 270 Q395 300 380 340 Q375 380 395 420 Q380 430 365 415 Q345 380 350 340 L340 330 L340 380 L300 380 L300 330 L180 330 L180 380 Z`;
const thHook: React.FC<P> = ({ at }) => (
  <>
    <Stroke d={elephant} at={at} dur={20} width={8} fill={GREY} />
    <Stroke d={`M265 225 Q220 240 235 295 Q265 305 290 275 ${circ(345, 265, 6)} M120 300 Q95 310 100 340`} at={at + 14} dur={10} width={6} />
    <Question at={at + 30} x={360} y={30} size={0.8} />
  </>
);

const longName: React.FC<P> = ({ at }) => (
  <>
    <Stroke d="M30 200 L490 200 L490 330 L30 330 Z M30 200 Q10 265 30 330 M490 200 Q510 265 490 330" at={at} dur={16} width={7} fill="#FFFFFF" />
    <Label x={260} y={245} at={at + 10} size={25}>Krung Thep Maha Nakhon Amon</Label>
    <Label x={260} y={283} at={at + 14} size={25}>Rattanakosin Mahinthara ...</Label>
    <Label x={260} y={318} at={at + 18} size={24}>...and much more!</Label>
    <Label x={260} y={130} at={at + 24} size={72} color={MARKER}>168 letters</Label>
    <Label x={260} y={420} at={at + 30} size={44}>Bangkok's full name</Label>
  </>
);

const neverColonized: React.FC<P> = ({ at }) => (
  <>
    <Stroke d="M90 470 L90 110" at={at} dur={8} width={9} />
    {[0, 1, 2, 3, 4].map((i) => (
      <Stroke key={i} d={rect(96, 120 + [0, 36, 72, 144, 180][i], 300, i === 2 ? 72 : 36)} at={at + 6 + i * 3} dur={6} width={5} fill={[MARKER, "#FFFFFF", INK, "#FFFFFF", MARKER][i]} />
    ))}
    <Stroke d="M300 400 L340 440 L430 340" at={at + 28} dur={8} width={14} color={MARKER} />
    <Label x={250} y={520} at={at + 34} size={46} color={MARKER}>never colonized!</Label>
  </>
);

const calendar2569: React.FC<P> = ({ at }) => (
  <>
    <Stroke d={`${rrect(110, 140, 300, 300, 22)} M110 210 L410 210 M180 120 L180 160 M340 120 L340 160`} at={at} dur={16} width={8} fill="#FFFFFF" />
    <Stroke d={rect(110, 140, 300, 70)} at={at + 10} dur={6} width={8} fill={MARKER} />
    <Label x={260} y={290} at={at + 14} size={56}>2026</Label>
    <Stroke d="M175 272 L345 272" at={at + 20} dur={4} width={9} color={MARKER} />
    <Label x={260} y={395} at={at + 24} size={92} color={MARKER}>2569</Label>
    <Label x={260} y={110} at={at + 30} size={48} color={MARKER}>+543 years</Label>
  </>
);

const thai44: React.FC<P> = ({ at }) => {
  const letters = "กขฃคฅฆงจฉชซฌญฎฏฐ".split("");
  return (
    <>
      {letters.map((ch, i) => (
        <Label key={i} x={110 + (i % 4) * 100} y={190 + Math.floor(i / 4) * 80} at={at + i * 2} size={60} color={i % 5 === 0 ? MARKER : INK}>{ch}</Label>
      ))}
      <Label x={260} y={110} at={at + 34} size={64} color={MARKER}>44 consonants</Label>
      <Label x={260} y={520} at={at + 40} size={40}>...and that's not all!</Label>
    </>
  );
};

const energyDrink: React.FC<P> = ({ at }) => (
  <>
    <Stroke d="M120 470 L120 270 Q120 230 145 215 L145 160 L195 160 L195 215 Q220 230 220 270 L220 470 Z" at={at} dur={16} width={8} fill={INK} />
    <Stroke d={rect(132, 300, 76, 90)} at={at + 10} dur={6} width={5} fill={MARKER} />
    <Stroke d={`${rrect(290, 220, 140, 250, 20)} M290 250 L430 250 M290 440 L430 440`} at={at + 14} dur={14} width={8} fill={GREY} />
    <Stroke d={bolt(360, 345, 1.4)} at={at + 22} dur={8} width={6} fill={MARKER} />
    <Label x={260} y={130} at={at + 28} size={56} color={MARKER}>Krating Daeng</Label>
    <Label x={260} y={530} at={at + 34} size={44}>Thailand, 1976</Label>
  </>
);


// ---- Episode 18: Lexus (generic drawings, no logos) ----
const lxHook: React.FC<P> = ({ at }) => (
  <>
    <Hatch at={at} y={20} />
    <Question at={at + 30} x={360} y={20} size={0.8} />
  </>
);

const secretF1: React.FC<P> = ({ at }) => (
  <>
    <Stroke d="M70 170 L200 170 L230 200 L450 200 L450 450 L70 450 Z" at={at} dur={16} width={8} fill={GREY} />
    <Stroke d="M110 260 L390 260 L390 345 L110 345 Z" at={at + 12} dur={8} width={7} color={MARKER} />
    <Label x={250} y={316} at={at + 18} size={38} color={MARKER}>TOP SECRET</Label>
    <Label x={260} y={420} at={at + 24} size={50}>project F1</Label>
    <Label x={260} y={120} at={at + 30} size={64} color={MARKER}>1983</Label>
  </>
);

const nameAlexis: React.FC<P> = ({ at }) => {
  const names: [string, number][] = [["Vectre", 170], ["Verone", 240], ["Calibre", 310], ["Alexis", 390]];
  return (
    <>
      <Stroke d={`${rrect(110, 110, 300, 340, 18)}`} at={at} dur={14} width={7} fill="#FFFFFF" />
      {names.map(([n, y], i) => (
        <Label key={n} x={260} y={y} at={at + 8 + i * 4} size={i === 3 ? 56 : 42} color={i === 3 ? MARKER : INK}>{n}</Label>
      ))}
      <Stroke d="M190 160 L330 160 M190 230 L330 230 M180 300 L340 300" at={at + 26} dur={6} width={6} />
      <Stroke d="M150 370 Q260 320 370 370 Q390 420 260 420 Q130 420 150 370" at={at + 30} dur={10} width={6} color={MARKER} />
      <Label x={260} y={510} at={at + 36} size={42}>219 name ideas</Label>
    </>
  );
};

const champagneTower: React.FC<P> = ({ at }) => {
  const glass = (x: number, y: number) => `M${x - 18} ${y - 50} L${x + 18} ${y - 50} L${x + 10} ${y - 22} L${x} ${y - 18} L${x} ${y - 4} M${x - 12} ${y} L${x + 12} ${y} M${x - 10} ${y - 22} L${x - 18} ${y - 50}`;
  const rows = [[0, 1, 2], [0.5, 1.5], [1]];
  return (
    <>
      <Hatch at={at} x={10} y={80} />
      {rows.map((r, ri) => r.map((c, ci) => (
        <Stroke key={`${ri}-${ci}`} d={glass(200 + c * 50, 300 - ri * 56)} at={at + 18 + ri * 5 + ci * 2} dur={6} width={5} fill={MARKER} />
      )))}
      <Label x={260} y={110} at={at + 36} size={66} color={MARKER}>145 mph</Label>
      <Label x={260} y={545} at={at + 40} size={40}>not a drop spilled!</Label>
    </>
  );
};

const origamiCat: React.FC<P> = ({ at }) => (
  <>
    <Stroke d="M140 200 L170 130 L210 190 L290 190 L330 130 L360 200 L360 300 L250 380 L140 300 Z" at={at} dur={18} width={8} fill="#FFFFFF" />
    <Stroke d="M140 200 L360 200 M250 380 L250 200 M210 250 L215 250 M290 250 L295 250 M235 300 L250 315 L265 300" at={at + 14} dur={10} width={6} />
    <Stroke d={`${circ(440, 110, 50)} M440 110 L440 76 M440 110 L466 126`} at={at + 22} dur={10} width={7} color={MARKER} fill="#FFFFFF" />
    <Label x={440} y={205} at={at + 30} size={40} color={MARKER}>90 sec</Label>
    <Label x={250} y={450} at={at + 34} size={40}>weaker hand!</Label>
  </>
);

const hoverboard: React.FC<P> = ({ at }) => (
  <>
    <Stroke d="M60 450 L460 450" at={at} dur={8} width={8} />
    <Stroke d="M70 470 L120 470 M170 470 L220 470 M270 470 L320 470 M370 470 L420 470" at={at + 4} dur={6} width={6} color={MARKER} />
    <Stroke d="M90 300 Q90 270 130 270 L390 270 Q430 270 430 300 Q430 330 390 330 L130 330 Q90 330 90 300 Z" at={at + 10} dur={14} width={8} fill={GREY} />
    <Stroke d="M150 290 Q170 280 190 290 M330 290 Q350 280 370 290" at={at + 18} dur={6} width={5} />
    <Stroke d="M130 360 Q150 380 130 400 M260 360 Q280 380 260 400 M390 360 Q410 380 390 400" at={at + 22} dur={8} width={6} color={MARKER} />
    <Stroke d="M150 250 Q140 230 150 210 M370 250 Q360 230 370 210" at={at + 26} dur={6} width={4} />
    <Label x={260} y={150} at={at + 30} size={64} color={MARKER}>it floats!</Label>
    <Label x={260} y={530} at={at + 36} size={40}>2015, magnets</Label>
  </>
);


// ---- Episode 19: Toyota Supra (generic drawings, no logos or film cars) ----
/** A generic low sports coupe in side view. Spans x 50–470, y 250–410 at scale 1. */
const Coupe: React.FC<P & { x?: number; y?: number; s?: number; body?: string }> = ({ at, x = 0, y = 0, s = 1, body = GREY }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Stroke d="M50 370 L55 330 Q70 315 140 305 L215 262 Q260 250 320 262 L390 300 Q455 308 470 335 L470 370 Z" at={at} dur={16} width={8} fill={body} />
    <Stroke d="M225 275 L265 268 L265 302 L170 304 Z M280 268 Q315 270 360 300 L280 302 Z" at={at + 10} dur={8} width={6} fill="#FFFFFF" />
    <Stroke d={`${circ(135, 375, 34)} ${circ(385, 375, 34)} ${circ(135, 375, 12)} ${circ(385, 375, 12)}`} at={at + 14} dur={10} width={7} fill="#FFFFFF" />
  </g>
);

const supraHook: React.FC<P> = ({ at }) => (
  <>
    <Coupe at={at} y={30} />
    <Stroke d="M10 330 L40 330 M0 360 L35 360" at={at + 24} dur={6} width={6} color={MARKER} />
    <Question at={at + 30} x={360} y={30} size={0.8} />
  </>
);

const latinSupra: React.FC<P> = ({ at }) => (
  <>
    <Stroke d={`${rrect(90, 250, 340, 130, 18)}`} at={at} dur={12} width={8} fill="#FFFFFF" />
    <Label x={260} y={335} at={at + 10} size={80}>SUPRA</Label>
    <Stroke d={arrow(260, 230, 260, 120)} at={at + 18} dur={8} width={8} color={MARKER} />
    <Label x={260} y={95} at={at + 24} size={52} color={MARKER}>to go beyond</Label>
    <Label x={260} y={450} at={at + 30} size={40}>(Latin)</Label>
  </>
);

const celica1978: React.FC<P> = ({ at }) => (
  <>
    <Coupe at={at} x={10} y={30} s={0.5} />
    <Label x={130} y={150} at={at + 18} size={38}>Celica</Label>
    <Coupe at={at + 10} x={170} y={160} s={0.68} body={MARKER} />
    <Label x={330} y={290} at={at + 26} size={44} color={MARKER}>Supra</Label>
    <Stroke d={arrow(200, 230, 260, 290)} at={at + 30} dur={6} width={6} />
    <Label x={260} y={90} at={at + 34} size={60} color={MARKER}>1978</Label>
  </>
);

const gap17: React.FC<P> = ({ at }) => (
  <>
    <Stroke d="M50 320 L470 320" at={at} dur={12} width={8} />
    <Stroke d={`${circ(70, 320, 18)} ${circ(450, 320, 18)}`} at={at + 8} dur={6} width={7} fill={MARKER} />
    <Label x={70} y={390} at={at + 12} size={48}>2002</Label>
    <Label x={450} y={390} at={at + 14} size={48}>2019</Label>
    <Label x={260} y={290} at={at + 18} size={46}>z z z ...</Label>
    <Label x={260} y={170} at={at + 24} size={80} color={MARKER}>17 years</Label>
    <Label x={260} y={470} at={at + 30} size={40}>no new Supra!</Label>
  </>
);

const twinCars: React.FC<P> = ({ at }) => (
  <>
    <Coupe at={at} x={-20} y={90} s={0.5} />
    <Coupe at={at + 8} x={225} y={90} s={0.5} body={MARKER} />
    <Label x={110} y={335} at={at + 18} size={40}>Toyota</Label>
    <Label x={355} y={335} at={at + 20} size={40}>BMW</Label>
    <Label x={232} y={290} at={at + 24} size={60} color={MARKER}>=</Label>
    <Label x={260} y={110} at={at + 28} size={56} color={MARKER}>twins!</Label>
    <Label x={260} y={430} at={at + 34} size={40}>made in Austria</Label>
  </>
);

const auctionGavel: React.FC<P> = ({ at }) => (
  <>
    <Stroke d="M130 260 L260 130 L310 180 L180 310 Z" at={at} dur={12} width={8} fill={GREY} />
    <Stroke d="M245 245 L420 420" at={at + 10} dur={8} width={14} />
    <Stroke d={rrect(60, 420, 220, 50, 12)} at={at + 16} dur={8} width={7} fill={INK} />
    <Label x={260} y={90} at={at + 26} size={68} color={MARKER}>$550,000</Label>
    <Label x={410} y={250} at={at + 32} size={52}>SOLD!</Label>
  </>
);


// ---- Episode 20: what is Bitcoin ----
/** A generic coin with a hand-drawn "B" and two ticks (the public-domain bitcoin sign idea, no logo). */
const Coin: React.FC<P & { cx?: number; cy?: number; r?: number }> = ({ at, cx = 260, cy = 270, r = 150 }) => (
  <>
    <Stroke d={circ(cx, cy, r)} at={at} dur={14} width={8} fill={MARKER} />
    <Stroke d={circ(cx, cy, r * 0.8)} at={at + 8} dur={10} width={5} />
    <Stroke
      d={`M${cx - r * 0.25} ${cy - r * 0.45} L${cx - r * 0.25} ${cy + r * 0.45} M${cx - r * 0.25} ${cy - r * 0.45} L${cx + r * 0.08} ${cy - r * 0.45} Q${cx + r * 0.32} ${cy - r * 0.45} ${cx + r * 0.32} ${cy - r * 0.23} Q${cx + r * 0.32} ${cy} ${cx + r * 0.05} ${cy} L${cx - r * 0.25} ${cy} M${cx + r * 0.05} ${cy} L${cx + r * 0.12} ${cy} Q${cx + r * 0.4} ${cy} ${cx + r * 0.4} ${cy + r * 0.23} Q${cx + r * 0.4} ${cy + r * 0.45} ${cx + r * 0.12} ${cy + r * 0.45} L${cx - r * 0.25} ${cy + r * 0.45} M${cx - r * 0.12} ${cy - r * 0.6} L${cx - r * 0.12} ${cy - r * 0.45} M${cx + r * 0.05} ${cy - r * 0.6} L${cx + r * 0.05} ${cy - r * 0.45} M${cx - r * 0.12} ${cy + r * 0.45} L${cx - r * 0.12} ${cy + r * 0.6} M${cx + r * 0.05} ${cy + r * 0.45} L${cx + r * 0.05} ${cy + r * 0.6}`}
      at={at + 14}
      dur={16}
      width={Math.max(5, r * 0.07)}
      color="#FFFFFF"
    />
  </>
);

const btcHook: React.FC<P> = ({ at }) => (
  <>
    <Coin at={at} cx={240} cy={290} r={160} />
    <Question at={at + 30} x={360} y={-10} size={0.8} />
    <Label x={420} y={480} at={at + 34} size={44}>30 sec</Label>
  </>
);

const noBank: React.FC<P> = ({ at }) => (
  <>
    <Stroke d={rrect(40, 140, 170, 300, 26)} at={at} dur={12} width={8} fill={GREY} />
    <Coin at={at + 8} cx={125} cy={280} r={60} />
    <Stroke d={`M290 230 L400 170 L510 230 Z ${rect(300, 390, 200, 24)} M320 240 L320 390 M370 240 L370 390 M430 240 L430 390 M480 240 L480 390`} at={at + 18} dur={14} width={7} />
    <Stroke d="M280 160 L515 430 M515 160 L280 430" at={at + 30} dur={10} width={12} color={MARKER} />
    <Label x={125} y={500} at={at + 36} size={44}>digital</Label>
    <Label x={400} y={500} at={at + 40} size={44}>no bank!</Label>
  </>
);

const ledgerChain: React.FC<P> = ({ at }) => (
  <>
    {[0, 1, 2].map((i) => {
      const x = 20 + i * 172;
      return (
        <React.Fragment key={i}>
          <Stroke d={rrect(x, 190, 140, 160, 14)} at={at + i * 8} dur={10} width={7} fill={i === 2 ? MARKER : GREY} />
          <Stroke d={`M${x + 22} 235 L${x + 118} 235 M${x + 22} 270 L${x + 118} 270 M${x + 22} 305 L${x + 90} 305`} at={at + i * 8 + 6} dur={8} width={5} />
          {i < 2 ? <Stroke d={`${circ(x + 156, 255, 14)} ${circ(x + 156, 285, 14)}`} at={at + i * 8 + 10} dur={8} width={6} /> : null}
        </React.Fragment>
      );
    })}
    <Label x={260} y={120} at={at + 32} size={64} color={MARKER}>blockchain</Label>
    <Label x={260} y={440} at={at + 38} size={42}>a public list of payments</Label>
  </>
);

const Monitor = (x: number, y: number) => `${rrect(x, y, 130, 95, 10)} M${x + 65} ${y + 95} L${x + 65} ${y + 120} M${x + 35} ${y + 122} L${x + 95} ${y + 122}`;
const miningPcs: React.FC<P> = ({ at }) => (
  <>
    {[0, 1, 2].map((i) => (
      <React.Fragment key={i}>
        <Stroke d={Monitor(25 + i * 170, 250)} at={at + i * 6} dur={10} width={7} fill={GREY} />
        <Stroke d={`M${60 + i * 170} 300 L${85 + i * 170} 322 L${125 + i * 170} 275`} at={at + 18 + i * 4} dur={6} width={9} color={MARKER} />
      </React.Fragment>
    ))}
    <Coin at={at + 26} cx={110} cy={140} r={55} />
    <Coin at={at + 30} cx={240} cy={110} r={55} />
    <Label x={400} y={135} at={at + 36} size={52} color={MARKER}>+ new!</Label>
    <Label x={260} y={470} at={at + 40} size={46}>"mining"</Label>
  </>
);

const coin21m: React.FC<P> = ({ at }) => (
  <>
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <Stroke key={i} d={`M150 ${430 - i * 40} Q260 ${470 - i * 40} 370 ${430 - i * 40} L370 ${400 - i * 40} Q260 ${360 - i * 40} 150 ${400 - i * 40} Z`} at={at + i * 4} dur={8} width={6} fill={i % 2 ? GREY : MARKER} />
    ))}
    <Label x={260} y={110} at={at + 30} size={70} color={MARKER}>21,000,000</Label>
    <Label x={450} y={215} at={at + 36} size={46}>MAX</Label>
  </>
);

const satoshiMystery: React.FC<P> = ({ at }) => (
  <>
    <Stroke d={`${circ(260, 200, 80)}`} at={at} dur={12} width={8} fill={GREY} />
    <Stroke d="M170 210 Q170 90 260 90 Q350 90 350 210 L370 300 Q260 270 150 300 Z" at={at + 8} dur={14} width={8} fill={INK} />
    <Label x={260} y={235} at={at + 20} size={90} color="#FFFFFF">?</Label>
    <Stroke d="M200 300 Q260 280 320 300 L360 440 L160 440 Z" at={at + 16} dur={12} width={8} fill={INK} />
    <Label x={260} y={500} at={at + 30} size={44} color={MARKER}>Satoshi Nakamoto</Label>
    <Label x={90} y={110} at={at + 36} size={48}>who??</Label>
  </>
);


// ---- Episode 21: why only 21 million bitcoins ----
const mathHook: React.FC<P> = ({ at }) => (
  <>
    <Coin at={at} cx={200} cy={300} r={130} />
    <Label x={260} y={110} at={at + 26} size={66} color={MARKER}>21,000,000</Label>
    <Question at={at + 32} x={340} y={150} size={0.7} />
  </>
);

const block50: React.FC<P> = ({ at }) => (
  <>
    <Stroke d={`${rect(60, 220, 180, 180)} M60 220 L110 170 L290 170 L240 220 M240 400 L290 350 L290 170`} at={at} dur={14} width={8} fill={GREY} />
    <Label x={150} y={325} at={at + 12} size={44}>block</Label>
    <Stroke d={arrow(300, 290, 360, 290)} at={at + 18} dur={6} width={7} />
    <Coin at={at + 22} cx={430} cy={290} r={70} />
    <Label x={430} y={420} at={at + 32} size={64} color={MARKER}>50</Label>
    <Label x={260} y={110} at={at + 36} size={44}>reward per block</Label>
  </>
);

const halvingBars: React.FC<P> = ({ at }) => {
  const vals = ["50", "25", "12.5", "6.25"];
  return (
    <>
      {vals.map((v, i) => {
        const h = 260 / Math.pow(2, i);
        const x = 40 + i * 120;
        return (
          <React.Fragment key={v}>
            <Stroke d={rect(x, 420 - h, 90, h)} at={at + i * 8} dur={8} width={7} fill={i === 0 ? MARKER : GREY} />
            <Label x={x + 45} y={405 - h} at={at + i * 8 + 6} size={40}>{v}</Label>
          </React.Fragment>
        );
      })}
      <Label x={260} y={480} at={at + 40} size={40}>every 210,000 blocks</Label>
      <Label x={340} y={225} at={at + 34} size={40} color={MARKER}>half, half, half…</Label>
    </>
  );
};

const sum100: React.FC<P> = ({ at }) => {
  const parts: React.ReactNode[] = [];
  let x = 40;
  let w = 220;
  for (let i = 0; i < 6; i++) {
    parts.push(<Stroke key={i} d={rect(x, 200, w, 200)} at={at + i * 5} dur={6} width={6} fill={i % 2 ? GREY : MARKER} />);
    x += w;
    w /= 2;
  }
  return (
    <>
      <Stroke d={rect(40, 200, 440, 200)} at={at} dur={10} width={9} />
      {parts}
      <Label x={150} y={315} at={at + 14} size={52} color="#FFFFFF">50</Label>
      <Label x={315} y={315} at={at + 18} size={40}>25</Label>
      <Label x={260} y={140} at={at + 32} size={72} color={MARKER}>= 100</Label>
      <Label x={260} y={470} at={at + 38} size={40}>never more than 100!</Label>
    </>
  );
};

const times100: React.FC<P> = ({ at }) => (
  <>
    <Label x={260} y={140} at={at} size={72}>210,000</Label>
    <Label x={260} y={240} at={at + 10} size={72}>× 100</Label>
    <Stroke d="M80 280 L440 280" at={at + 18} dur={8} width={9} />
    <Label x={260} y={380} at={at + 24} size={80} color={MARKER}>21,000,000</Label>
    <Label x={260} y={460} at={at + 32} size={40}>bitcoins, max!</Label>
  </>
);

const year2140: React.FC<P> = ({ at }) => (
  <>
    <Stroke d={rrect(70, 150, 260, 280, 20)} at={at} dur={12} width={8} fill={GREY} />
    <Stroke d={`${rect(70, 150, 260, 70)} M130 130 L130 170 M270 130 L270 170`} at={at + 8} dur={10} width={8} fill={MARKER} />
    <Label x={200} y={350} at={at + 16} size={84}>2140</Label>
    <Coin at={at + 24} cx={430} cy={310} r={65} />
    <Label x={435} y={210} at={at + 34} size={40}>last one!</Label>
  </>
);


// ---- Episode 22: Lexus LFA ----
const lfaHook: React.FC<P> = ({ at }) => (
  <>
    <Coupe at={at} y={30} body={MARKER} />
    <Stroke d="M10 330 L40 330 M0 360 L35 360 M5 390 L38 390" at={at + 24} dur={6} width={6} color={MARKER} />
    <Label x={260} y={120} at={at + 28} size={76}>LFA</Label>
    <Label x={430} y={200} at={at + 34} size={44} color={MARKER}>V10</Label>
  </>
);

const only500: React.FC<P> = ({ at }) => (
  <>
    <Stroke d={`${circ(260, 250, 150)}`} at={at} dur={14} width={9} fill={MARKER} />
    <Stroke d="M180 385 L150 480 L200 455 L230 495 L245 400 M340 385 L370 480 L320 455 L290 495 L275 400" at={at + 10} dur={10} width={7} fill={GREY} />
    <Label x={260} y={225} at={at + 16} size={44} color="#FFFFFF">only</Label>
    <Label x={260} y={300} at={at + 20} size={96} color="#FFFFFF">500</Label>
    <Label x={260} y={70} at={at + 28} size={42}>2010 – 2012</Label>
  </>
);

const musicTeam: React.FC<P> = ({ at }) => (
  <>
    <Stroke d={`${rect(40, 300, 260, 110)} M73 300 L73 410 M106 300 L106 410 M139 300 L139 410 M172 300 L172 410 M205 300 L205 410 M238 300 L238 410 M271 300 L271 410`} at={at} dur={14} width={7} fill="#FFFFFF" />
    <Stroke d={`${rect(62, 300, 20, 62)} ${rect(95, 300, 20, 62)} ${rect(161, 300, 20, 62)} ${rect(194, 300, 20, 62)} ${rect(227, 300, 20, 62)}`} at={at + 8} dur={8} width={5} fill={INK} />
    <Stroke d={`${rrect(330, 270, 150, 90, 14)} M480 300 L510 300 M480 330 L510 330`} at={at + 14} dur={10} width={7} fill={GREY} />
    <Label x={405} y={330} at={at + 18} size={44}>V10</Label>
    <Stroke d="M150 240 L150 150 L200 140 L200 225 M150 240 m-18 0 a18 14 0 1 0 36 0 a18 14 0 1 0 -36 0 M200 225 m-18 0 a18 14 0 1 0 36 0 a18 14 0 1 0 -36 0" at={at + 22} dur={10} width={7} color={MARKER} />
    <Stroke d="M330 200 Q360 170 390 200 Q420 230 450 200" at={at + 28} dur={8} width={7} color={MARKER} />
    <Label x={260} y={480} at={at + 34} size={42}>tuned like music</Label>
  </>
);

const carbonLoom: React.FC<P> = ({ at }) => {
  const lines: string[] = [];
  for (let i = 0; i <= 8; i++) { lines.push(`M${120 + i * 35} 150 L${120 + i * 35} 430`); lines.push(`M120 ${150 + i * 35} L400 ${150 + i * 35}`); }
  return (
    <>
      <Stroke d={rect(100, 130, 320, 320)} at={at} dur={10} width={9} fill={GREY} />
      <Stroke d={lines.join(' ')} at={at + 6} dur={18} width={5} color={INK} />
      <Stroke d="M60 160 L100 160 M60 420 L100 420 M420 160 L460 160 M420 420 L460 420" at={at + 20} dur={6} width={8} color={MARKER} />
      <Label x={260} y={90} at={at + 26} size={52} color={MARKER}>carbon fiber</Label>
      <Label x={260} y={500} at={at + 32} size={42}>woven like cloth</Label>
    </>
  );
};

const price375: React.FC<P> = ({ at }) => (
  <>
    <Stroke d="M80 200 L150 130 L460 130 L460 330 L150 330 Z" at={at} dur={14} width={8} fill={MARKER} />
    <Stroke d={circ(150, 230, 16)} at={at + 8} dur={6} width={6} fill="#FFFFFF" />
    <Stroke d="M134 230 Q60 260 40 360" at={at + 12} dur={8} width={5} />
    <Label x={315} y={250} at={at + 16} size={56} color="#FFFFFF">$375,000</Label>
    <Label x={300} y={420} at={at + 26} size={44}>brand new, in the US</Label>
  </>
);

const digitalTach: React.FC<P> = ({ at }) => (
  <>
    <Stroke d={`${circ(170, 270, 130)}`} at={at} dur={14} width={8} fill={GREY} />
    <Stroke d="M80 340 A110 110 0 1 1 260 340" at={at + 6} dur={10} width={6} />
    <Stroke d="M170 270 L95 320" at={at + 12} dur={6} width={8} color={INK} />
    <Label x={170} y={235} at={at + 16} size={48} color={MARKER}>?!</Label>
    <Stroke d={rrect(330, 200, 160, 120, 14)} at={at + 18} dur={10} width={8} fill={INK} />
    <Label x={410} y={278} at={at + 24} size={52} color={MARKER}>9000</Label>
    <Label x={410} y={380} at={at + 28} size={48}>0.6 sec</Label>
    <Stroke d={arrow(290, 260, 325, 260)} at={at + 30} dur={6} width={7} color={MARKER} />
    <Label x={260} y={480} at={at + 34} size={42}>so they went digital!</Label>
  </>
);


// ---- Episode 23: iPhone ----
const PURPLE = "#7B3FE4";
/** A generic touchscreen phone (no logos). */
const Phone: React.FC<P & { x?: number; y?: number; w?: number; h?: number; screen?: string }> = ({ at, x = 170, y = 80, w = 180, h = 360, screen = "#FFFFFF" }) => (
  <>
    <Stroke d={rrect(x, y, w, h, 30)} at={at} dur={12} width={8} fill={INK} />
    <Stroke d={rrect(x + 12, y + 40, w - 24, h - 90, 8)} at={at + 6} dur={8} width={4} fill={screen} />
    <Stroke d={circ(x + w / 2, y + h - 25, 12)} at={at + 10} dur={5} width={4} color="#FFFFFF" />
  </>
);

const iphoneHook: React.FC<P> = ({ at }) => (
  <>
    <Phone at={at} x={150} y={90} w={190} h={380} />
    <Question at={at + 22} x={350} y={10} size={0.8} />
    <Label x={245} y={300} at={at + 18} size={60} color={MARKER}>5</Label>
  </>
);

const projectPurple: React.FC<P> = ({ at }) => (
  <>
    <Stroke d="M60 170 L200 170 L230 200 L460 200 L460 440 L60 440 Z" at={at} dur={14} width={8} fill={GREY} />
    <Stroke d={rect(120, 250, 280, 70)} at={at + 10} dur={8} width={7} fill="#FFFFFF" />
    <Label x={260} y={300} at={at + 16} size={50} color={PURPLE}>PURPLE</Label>
    <Stroke d={`M110 350 L410 420 M110 420 L410 350`} at={at + 22} dur={4} width={0} />
    <Label x={260} y={390} at={at + 22} size={40} color={MARKER}>TOP SECRET</Label>
    <Label x={260} y={110} at={at + 28} size={44}>code name</Label>
  </>
);

const keysScratch: React.FC<P> = ({ at }) => (
  <>
    <Phone at={at} x={50} y={100} w={160} h={320} />
    <Stroke d="M80 180 L170 230 M75 260 L180 300 M100 330 L160 210" at={at + 14} dur={8} width={4} color={MARKER} />
    <Stroke d={`${circ(320, 170, 30)} M342 192 L410 260 L395 275 M385 250 L370 265`} at={at + 18} dur={10} width={7} />
    <Stroke d={arrow(240, 360, 320, 360)} at={at + 26} dur={6} width={8} color={MARKER} />
    <Stroke d={rrect(340, 290, 130, 150, 18)} at={at + 30} dur={10} width={7} fill="#E8F4FF" />
    <Stroke d="M360 310 L400 350 M390 305 L450 365" at={at + 36} dur={6} width={5} color="#FFFFFF" />
    <Label x={405} y={480} at={at + 38} size={44} color={MARKER}>glass!</Label>
    <Label x={130} y={480} at={at + 34} size={40}>plastic</Label>
  </>
);

const noAppStore: React.FC<P> = ({ at }) => {
  const icons: string[] = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) icons.push(rrect(108 + c * 38, 150 + r * 42, 28, 28, 6));
  return (
    <>
      <Phone at={at} x={90} y={100} w={150} h={320} />
      <Stroke d={icons.join(' ')} at={at + 12} dur={10} width={4} fill={GREY} />
      <Stroke d={rrect(275, 180, 225, 110, 20)} at={at + 18} dur={10} width={7} fill="#FFFFFF" />
      <Label x={388} y={248} at={at + 22} size={38}>App Store</Label>
      <Stroke d="M265 170 L510 300 M510 170 L265 300" at={at + 28} dur={8} width={10} color={MARKER} />
      <Label x={395} y={365} at={at + 32} size={40}>came in 2008</Label>
    </>
  );
};

const threeBillion: React.FC<P> = ({ at }) => (
  <>
    {[0, 1, 2, 3, 4].map((i) => (
      <Stroke key={i} d={rrect(30 + i * 26, 220 - i * 18, 110, 210, 18)} at={at + i * 4} dur={8} width={6} fill={i % 2 ? GREY : INK} />
    ))}
    <Label x={365} y={260} at={at + 26} size={48} color={MARKER}>3 billion</Label>
    <Label x={365} y={322} at={at + 32} size={42}>sold!</Label>
    <Label x={230} y={480} at={at + 36} size={40}>3,000,000,000</Label>
  </>
);

const clock941: React.FC<P> = ({ at }) => (
  <>
    <Phone at={at} x={150} y={70} w={220} h={420} />
    <Label x={260} y={220} at={at + 18} size={84}>9:41</Label>
    <Label x={260} y={270} at={at + 24} size={24}>Tuesday, Jan 9</Label>
    <Stroke d={`${circ(75, 130, 50)} M75 130 L75 95 M75 130 L103 130`} at={at + 28} dur={10} width={6} color={MARKER} />
  </>
);


// ---- Episode 24: airplane window hole ----
const SKY = "#CFE8FF";
/** A rounded airplane window (frame + glass) centred at cx,cy. */
const PlaneWindow = (cx: number, cy: number, w: number, h: number) => rrect(cx - w / 2, cy - h / 2, w, h, w * 0.45);
const windowHook: React.FC<P> = ({ at }) => (
  <>
    <Stroke d={rect(40, 90, 440, 400)} at={at} dur={8} width={6} fill={GREY} />
    <Stroke d={PlaneWindow(250, 290, 230, 320)} at={at + 6} dur={12} width={12} fill="#FFFFFF" />
    <Stroke d={PlaneWindow(250, 290, 180, 270)} at={at + 12} dur={10} width={6} fill={SKY} />
    <Stroke d="M190 250 Q210 230 235 250 Q255 230 280 250 Q300 250 300 265 L185 265 Q175 255 190 250 Z" at={at + 18} dur={8} width={4} fill="#FFFFFF" />
    <Question at={at + 26} x={360} y={30} size={0.7} />
  </>
);

const tinyHole: React.FC<P> = ({ at }) => (
  <>
    <Stroke d={PlaneWindow(200, 280, 230, 320)} at={at} dur={12} width={12} fill="#FFFFFF" />
    <Stroke d={PlaneWindow(200, 280, 180, 270)} at={at + 6} dur={10} width={6} fill={SKY} />
    <Stroke d={circ(200, 385, 7)} at={at + 14} dur={4} width={5} fill={INK} />
    <Stroke d={`${circ(200, 385, 30)} M222 407 L300 470`} at={at + 18} dur={8} width={6} color={MARKER} />
    <Label x={420} y={250} at={at + 26} size={46} color={MARKER}>don't</Label>
    <Label x={420} y={305} at={at + 28} size={46} color={MARKER}>panic!</Label>
  </>
);

const threePanes: React.FC<P> = ({ at }) => (
  <>
    <Stroke d="M120 100 Q90 280 120 460" at={at} dur={10} width={14} color={INK} />
    <Stroke d="M250 100 Q220 280 250 460" at={at + 8} dur={10} width={11} color={MARKER} />
    <Stroke d="M380 100 Q350 280 380 460" at={at + 16} dur={10} width={8} color="#7FB8E6" />
    <Stroke d={circ(229, 380, 9)} at={at + 22} dur={4} width={4} fill="#FFFFFF" />
    <Label x={105} y={505} at={at + 26} size={36}>outer</Label>
    <Label x={240} y={505} at={at + 30} size={36} color={MARKER}>middle</Label>
    <Label x={375} y={505} at={at + 34} size={36}>inner</Label>
    <Label x={300} y={370} at={at + 38} size={34} color={MARKER}>← hole</Label>
  </>
);

const outerPressure: React.FC<P> = ({ at }) => (
  <>
    <Stroke d="M110 90 Q80 270 110 450" at={at} dur={10} width={16} color={INK} />
    <Stroke d="M240 90 Q210 270 240 450" at={at + 6} dur={8} width={9} color={MARKER} />
    <Stroke d={circ(219, 360, 8)} at={at + 10} dur={4} width={4} fill="#FFFFFF" />
    <Stroke d={`${arrow(440, 360, 240, 360)}`} at={at + 14} dur={8} width={8} color={MARKER} />
    <Stroke d={`${arrow(205, 160, 130, 160)} ${arrow(200, 260, 117, 260)} ${arrow(205, 360, 130, 360)}`} at={at + 22} dur={8} width={7} color={MARKER} />
    <Label x={360} y={320} at={at + 26} size={36}>cabin air</Label>
    <Label x={110} y={500} at={at + 30} size={40} color={MARKER}>strong!</Label>
  </>
);

const noFog: React.FC<P> = ({ at }) => (
  <>
    <Stroke d={PlaneWindow(200, 270, 230, 320)} at={at} dur={12} width={12} fill="#FFFFFF" />
    <Stroke d={PlaneWindow(200, 270, 180, 270)} at={at + 6} dur={10} width={6} fill={SKY} />
    <Stroke d={circ(200, 375, 7)} at={at + 12} dur={4} width={5} fill={INK} />
    <Stroke d="M215 365 Q260 330 300 345 M222 380 Q280 380 320 360 M212 392 Q260 420 305 410" at={at + 16} dur={10} width={5} color={MARKER} />
    <Stroke d={`${circ(330, 335, 9)} ${circ(350, 365, 7)} ${circ(330, 405, 8)}`} at={at + 22} dur={6} width={4} fill="#9CCBF0" />
    <Label x={200} y={90} at={at + 28} size={48} color={MARKER}>no fog!</Label>
    <Label x={210} y={490} at={at + 32} size={38}>moisture escapes</Label>
  </>
);


// ---- Episode 29: snowman ----
const SNOW = "#FFFFFF";
/** A classic three-ball snowman standing on y = base, centred at cx, scaled by s. */
const snowmanBalls = (cx: number, base: number, s = 1, balls = 3) => {
  const r1 = 70 * s;
  const r2 = 52 * s;
  const r3 = 38 * s;
  if (balls === 2) return `${circ(cx, base - r1, r1)} ${circ(cx, base - 2 * r1 - r3 * 0.9, r3 * 1.15)}`;
  return `${circ(cx, base - r1, r1)} ${circ(cx, base - 2 * r1 - r2 + 8 * s, r2)} ${circ(cx, base - 2 * r1 - 2 * r2 - r3 + 16 * s, r3)}`;
};
const snowHook: React.FC<P> = ({ at }) => (
  <>
    <Stroke d="M30 470 Q260 440 490 470" at={at} dur={8} width={6} />
    <Stroke d={snowmanBalls(230, 465)} at={at + 4} dur={18} width={8} fill={SNOW} />
    <Stroke d="M190 155 L270 155 M200 155 L205 95 L255 95 L260 155" at={at + 18} dur={8} width={8} fill={INK} />
    <Stroke d={`${circ(215, 195, 6)} ${circ(245, 195, 6)}`} at={at + 22} dur={4} width={4} fill={INK} />
    <Stroke d="M230 210 L280 220 L230 222 Z" at={at + 24} dur={4} width={4} fill={MARKER} />
    <Stroke d="M180 290 L105 245 L90 220 M105 245 L80 250 M280 290 L355 245 L370 220 M355 245 L380 250" at={at + 26} dur={8} width={6} />
    <Stroke d={`${circ(230, 290, 6)} ${circ(230, 325, 6)} ${circ(230, 380, 7)}`} at={at + 30} dur={4} width={4} fill={INK} />
    <Question at={at + 34} x={380} y={40} size={0.7} />
  </>
);
const book1380: React.FC<P> = ({ at }) => (
  <>
    <Stroke d="M40 140 Q150 110 255 140 L255 470 Q150 440 40 470 Z M255 140 Q360 110 470 140 L470 470 Q360 440 255 470 Z" at={at} dur={14} width={7} fill="#FFF6E5" />
    <Stroke d="M80 190 L210 190 M80 225 L200 225 M80 260 L215 260 M80 295 L190 295 M80 330 L210 330 M295 190 L360 190 M295 225 L350 225 M295 260 L365 260 M295 295 L340 295" at={at + 10} dur={10} width={4} color="#B9A98A" />
    <Stroke d={snowmanBalls(420, 420, 0.42)} at={at + 18} dur={10} width={5} fill={SNOW} />
    <Stroke d={`${circ(420, 330, 52)}`} at={at + 26} dur={6} width={5} color={MARKER} />
    <Label x={250} y={90} at={at + 30} size={64} color={MARKER}>1380</Label>
  </>
);
const brussels110: React.FC<P> = ({ at }) => (
  <>
    <Stroke d="M30 300 L30 200 L60 200 L60 170 L90 170 L90 200 L120 200 L120 120 L140 80 L160 120 L160 200 L200 200 L200 150 L240 150 L240 200 L270 200 L270 300" at={at} dur={14} width={6} fill={GREY} />
    <Stroke d="M30 460 L490 460" at={at + 6} dur={6} width={6} />
    {[70, 170, 270, 370, 460].map((x, i) => (
      <Stroke key={x} d={snowmanBalls(x, 458, 0.36 + (i % 2) * 0.06)} at={at + 10 + i * 4} dur={8} width={5} fill={SNOW} />
    ))}
    <Label x={400} y={170} at={at + 32} size={60} color={MARKER}>1511</Label>
    <Label x={405} y={230} at={at + 36} size={32}>110 snowmen</Label>
  </>
);
const japanTwo: React.FC<P> = ({ at }) => (
  <>
    <Stroke d="M30 440 L490 440" at={at} dur={6} width={6} />
    <Stroke d={snowmanBalls(140, 438, 1, 2)} at={at + 4} dur={14} width={7} fill={SNOW} />
    <Stroke d="M95 215 Q140 185 185 215 L178 240 L102 240 Z" at={at + 14} dur={6} width={6} fill="#9CCBF0" />
    <Stroke d={`${circ(125, 262, 5)} ${circ(155, 262, 5)}`} at={at + 18} dur={4} width={4} fill={INK} />
    <Stroke d={snowmanBalls(375, 438, 0.78)} at={at + 10} dur={14} width={7} fill={SNOW} />
    <Label x={140} y={495} at={at + 24} size={42} color={MARKER}>Japan: 2</Label>
    <Label x={375} y={495} at={at + 28} size={42}>West: 3</Label>
  </>
);
const glueSnow: React.FC<P> = ({ at }) => (
  <>
    <Stroke d={`${rrect(60, 90, 50, 300, 25)} ${circ(85, 420, 42)}`} at={at} dur={12} width={7} fill={SNOW} />
    <Stroke d={`M75 420 L75 300 L95 300 L95 420 Z ${circ(85, 420, 28)}`} at={at + 8} dur={8} width={4} fill={MARKER} />
    <Stroke d="M110 300 L135 300" at={at + 12} dur={4} width={5} />
    <Label x={175} y={312} at={at + 14} size={38}>0°C</Label>
    {[
      [270, 200],
      [370, 200],
      [320, 285],
      [420, 285],
      [270, 370],
      [370, 370],
    ].map(([x, y], i) => (
      <Stroke key={i} d={`M${x - 34} ${y} L${x + 34} ${y} M${x - 17} ${y - 29} L${x + 17} ${y + 29} M${x + 17} ${y - 29} L${x - 17} ${y + 29}`} at={at + 16 + i * 2} dur={6} width={6} color="#7FB8E6" />
    ))}
    <Stroke d={`${circ(320, 242, 10)} ${circ(370, 285, 10)} ${circ(320, 328, 10)} ${circ(420, 242, 9)}`} at={at + 30} dur={6} width={4} fill="#4FA8FF" />
    <Label x={345} y={470} at={at + 36} size={44} color={MARKER}>water = glue</Label>
  </>
);
const snowwoman37: React.FC<P> = ({ at }) => (
  <>
    <Stroke d="M20 490 L500 490" at={at} dur={6} width={6} />
    <Stroke d={`${circ(250, 395, 95)} ${circ(250, 230, 72)} ${circ(250, 110, 52)}`} at={at + 4} dur={18} width={8} fill={SNOW} />
    <Stroke d="M200 70 Q250 30 300 70 M215 75 L285 75" at={at + 18} dur={6} width={7} fill={MARKER} />
    <Stroke d={`${circ(232, 105, 6)} ${circ(268, 105, 6)} M224 95 L218 88 M230 94 L228 86 M262 94 L264 86 M268 95 L274 88`} at={at + 22} dur={6} width={4} fill={INK} />
    <Stroke d="M236 132 Q250 142 264 132" at={at + 24} dur={4} width={5} color="#E5484D" />
    <Stroke d="M190 160 Q250 180 310 160 L320 200 Q300 205 296 178" at={at + 26} dur={6} width={6} fill={MARKER} />
    <Stroke d="M60 488 L60 450 M48 470 L72 470 M60 450 L50 488 M60 450 L70 488" at={at + 30} dur={4} width={4} />
    <Stroke d={`${circ(60, 440, 9)}`} at={at + 30} dur={3} width={4} />
    <Stroke d={`${arrow(420, 480, 420, 110)} ${arrow(420, 110, 420, 480)}`} at={at + 34} dur={8} width={6} color={MARKER} />
    <Label x={420} y={80} at={at + 40} size={52} color={MARKER}>37 m</Label>
    <Label x={95} y={420} at={at + 42} size={26}>you</Label>
  </>
);

export const PROPS2: Record<string, React.FC<P>> = {
  jeans: ({ at }) => (
    <>
      <Jeans at={at} />
      <Question at={at + 32} x={360} y={-30} size={0.8} />
    </>
  ),
  "jeans-pocket": ({ at }) => <Jeans at={at} mark />,
  patent: ({ at }) => <Patent at={at} />,
  "pocket-watch": ({ at }) => <Watch at={at} />,
  "watch-in-pocket": ({ at }) => <WatchInPocket at={at} />,
  "pen-cap": ({ at }) => (
    <>
      <Cap at={at} />
      <Question at={at + 24} x={360} y={60} size={0.8} />
    </>
  ),
  "cap-chewed": capChewed,
  "cap-air": capAir,
  "iso-doc": isoDoc,
  "cap-zoom": capZoom,
  onion: ({ at }) => (
    <>
      <Onion at={at} />
      <Question at={at + 28} x={380} y={60} size={0.8} />
    </>
  ),
  "onion-knife": onionKnife,
  "onion-gas": onionGas,
  "eye-tears": eyeTears,
  fridge,
  "six-bricks": sixBricks,
  "play-well": playWell,
  "brick-click": brickClick,
  "hair-ruler": hairRuler,
  "brick-stack": brickStack,
  laptop,
  "money-bag": moneyBag,
  "stock-chart": stockChart,
  house,
  hourglass,
  "growth-curve": growthCurve,
  "japan-flag": japanFlag,
  islands,
  "train-clock": trainClock,
  vending,
  temple,
  wallet,
  comments,
  "fast-car": fastCar,
  plane,
  "bavaria-flag": bavariaFlag,
  "four-cylinders": fourCylinders,
  "brand-family": brandFamily,
  "propeller-no": propellerNo,
  loom,
  andon,
  corolla,
  trophy,
  katakana,
  walkman,
  "opera-plane": operaPlane,
  "two-jacks": twoJacks,
  hotline,
  "name-tags": nameTags,
  "tape-stack": tapeStack,
  ipod,
  "pod-songs": podSongs,
  "mac-only": macOnly,
  "hard-drive": hardDrive,
  "pod-stack": podStack,
  "space-pod": spacePod,
  "coffee-cup": coffeeCup,
  "beans-only": beansOnly,
  "siren-book": sirenBook,
  "venti-cup": ventiCup,
  "short-cup": shortCup,
  pequod,
  "ev-hook": evHook,
  "carriage-1830": carriage1830,
  "one-in-three": oneInThree,
  "ev-taxi": evTaxi,
  "p1-car": p1Car,
  "torpedo-car": torpedoCar,
  "ford-hook": fordHook,
  "shed-wall": shedWall,
  "assembly-line": assemblyLine,
  "five-dollar": fiveDollar,
  "truck-49": truck49,
  charcoal,
  "vw-hook": vwHook,
  "peoples-car": peoplesCar,
  "timeline-65": timeline65,
  "million-cars": millionCars,
  "vw-brands": vwBrands,
  "vw-sausage": vwSausage,
  "th-hook": thHook,
  "long-name": longName,
  "never-colonized": neverColonized,
  "calendar-2569": calendar2569,
  "thai-44": thai44,
  "energy-drink": energyDrink,
  "lx-hook": lxHook,
  "secret-f1": secretF1,
  "name-alexis": nameAlexis,
  "champagne-tower": champagneTower,
  "origami-cat": origamiCat,
  hoverboard,
  "supra-hook": supraHook,
  "latin-supra": latinSupra,
  "celica-1978": celica1978,
  "gap-17": gap17,
  "twin-cars": twinCars,
  "auction-gavel": auctionGavel,
  "btc-hook": btcHook,
  "no-bank": noBank,
  "ledger-chain": ledgerChain,
  "mining-pcs": miningPcs,
  "coin-21m": coin21m,
  "satoshi-mystery": satoshiMystery,
  "math-hook": mathHook,
  "block-50": block50,
  "halving-bars": halvingBars,
  "sum-100": sum100,
  "times-100": times100,
  "year-2140": year2140,
  "lfa-hook": lfaHook,
  "only-500": only500,
  "music-team": musicTeam,
  "carbon-loom": carbonLoom,
  "price-375k": price375,
  "digital-tach": digitalTach,
  "iphone-hook": iphoneHook,
  "project-purple": projectPurple,
  "keys-scratch": keysScratch,
  "no-app-store": noAppStore,
  "three-billion": threeBillion,
  "clock-941": clock941,
  "window-hook": windowHook,
  "tiny-hole": tinyHole,
  "three-panes": threePanes,
  "outer-pressure": outerPressure,
  "no-fog": noFog,
  "snow-hook": snowHook,
  "book-1380": book1380,
  "brussels-110": brussels110,
  "japan-two": japanTwo,
  "glue-snow": glueSnow,
  "snowwoman-37m": snowwoman37,
};
