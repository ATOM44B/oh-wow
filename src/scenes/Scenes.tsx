import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Emoji } from "../components/Emoji";
import { KineticText } from "../components/KineticText";
import { Logo } from "../components/Logo";
import { FONT_FAMILY } from "../fonts";
import type { Beat, Episode } from "../schema";
import { SAFE, type Theme } from "../theme";

const EXIT = 7;

/** Lays content out inside the platform-safe area and animates it out at the end. */
const Shell: React.FC<{ children: React.ReactNode; justify?: "center" | "flex-start" }> = ({
  children,
  justify = "center",
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const out = interpolate(frame, [durationInFrames - EXIT, durationInFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill
      style={{
        paddingTop: SAFE.top + 110,
        paddingBottom: SAFE.bottom - 60,
        paddingLeft: SAFE.left,
        paddingRight: SAFE.right - 30,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: justify,
        gap: 40,
        opacity: 1 - out,
        transform: `translateY(${-out * 80}px) scale(${1 - out * 0.06})`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

const Pill: React.FC<{ children: React.ReactNode; bg: string; color: string; size?: number; delay?: number }> = ({
  children,
  bg,
  color,
  size = 46,
  delay = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - delay, fps, config: { damping: 14 } });
  return (
    <div
      style={{
        fontFamily: FONT_FAMILY,
        fontWeight: 800,
        fontSize: size,
        color,
        background: bg,
        padding: `${size * 0.18}px ${size * 0.6}px`,
        borderRadius: 999,
        transform: `scale(${s}) rotate(-2deg)`,
        boxShadow: "0 10px 0 rgba(0,0,0,0.18)",
        textTransform: "uppercase",
        letterSpacing: 1,
      }}
    >
      {children}
    </div>
  );
};

/** White card that springs up from below. */
const Card: React.FC<{ theme: Theme; children: React.ReactNode; delay?: number }> = ({ theme, children, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - delay, fps, config: { damping: 15, stiffness: 160 } });
  return (
    <div
      style={{
        background: theme.card,
        borderRadius: 48,
        padding: "48px 52px",
        width: "100%",
        boxShadow: "0 16px 0 rgba(0,0,0,0.16), 0 30px 60px rgba(0,0,0,0.22)",
        transform: `translateY(${(1 - s) * 260}px) rotate(${(1 - s) * 4}deg)`,
        opacity: Math.min(1, s * 2),
      }}
    >
      {children}
    </div>
  );
};

const defaultKicker = (lang: Episode["language"]) => (lang === "th" ? "รู้หรือไม่?" : "Did you know?");

export const HookScene: React.FC<{ ep: Episode; theme: Theme }> = ({ ep, theme }) => (
  <Shell>
    <Pill bg="white" color={theme.text}>
      {ep.kicker ?? defaultKicker(ep.language)}
    </Pill>
    <Emoji emoji={ep.emoji} size={250} delay={3} />
    <KineticText text={ep.hook} theme={theme} fontSize={98} color="white" delay={6} shadow />
  </Shell>
);

export const BeatScene: React.FC<{ beat: Beat; index: number; total: number; theme: Theme }> = ({
  beat,
  index,
  total,
  theme,
}) => (
  <Shell>
    <Pill bg={theme.accent} color={theme.onAccent} size={44}>
      {index + 1} / {total}
    </Pill>
    {beat.emoji ? <Emoji emoji={beat.emoji} size={190} delay={2} /> : null}
    <Card theme={theme} delay={3}>
      <KineticText text={beat.text} theme={theme} fontSize={70} color={theme.text} delay={8} stagger={2} />
    </Card>
  </Shell>
);

const Rays: React.FC<{ color: string }> = ({ color }) => {
  const frame = useCurrentFrame();
  const n = 18;
  const s = interpolate(frame, [0, 10], [0.2, 1], { extrapolateRight: "clamp" });
  return (
    <svg
      width={1600}
      height={1600}
      viewBox="-100 -100 200 200"
      style={{
        position: "absolute",
        left: "50%",
        top: 700,
        transform: `translate(-50%, -50%) rotate(${frame * 0.8}deg) scale(${s})`,
        opacity: 0.32,
      }}
    >
      {Array.from({ length: n }).map((_, i) => {
        const a0 = (i / n) * Math.PI * 2;
        const a1 = a0 + Math.PI / n;
        return (
          <path
            key={i}
            d={`M0 0 L${Math.cos(a0) * 140} ${Math.sin(a0) * 140} L${Math.cos(a1) * 140} ${Math.sin(a1) * 140} Z`}
            fill={color}
          />
        );
      })}
    </svg>
  );
};

const Stamp: React.FC<{ theme: Theme }> = ({ theme }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 9, stiffness: 200 } });
  const scale = interpolate(s, [0, 1], [3.2, 1]);
  const shake = frame > 4 && frame < 16 ? Math.sin(frame * 3) * (16 - frame) * 1.2 : 0;
  // Gentle heartbeat after it lands, so long reveals never look frozen.
  const pulse = frame > 20 ? 1 + Math.max(0, Math.sin((frame - 20) / 7)) * 0.04 : 1;
  return (
    <div
      style={{
        fontFamily: FONT_FAMILY,
        fontWeight: 900,
        fontSize: 200,
        lineHeight: 0.95,
        color: theme.accent,
        WebkitTextStroke: `10px ${theme.onAccent}`,
        paintOrder: "stroke fill",
        textShadow: `0 16px 0 ${theme.onAccent}`,
        transform: `translateX(${shake}px) scale(${scale * pulse}) rotate(-7deg)`,
        opacity: Math.min(1, s * 3),
        whiteSpace: "nowrap",
      }}
    >
      OH WOW!
    </div>
  );
};

export const RevealScene: React.FC<{ ep: Episode; theme: Theme }> = ({ ep, theme }) => (
  <AbsoluteFill>
    <Rays color="white" />
    <Shell>
      {ep.revealIsFact ? (
        <Pill bg={theme.accent} color={theme.onAccent} size={44}>
          {ep.beats.length + 1} / {ep.beats.length + 1}
        </Pill>
      ) : null}
      <Stamp theme={theme} />
      <Card theme={theme} delay={10}>
        <KineticText text={ep.reveal} theme={theme} fontSize={68} color={theme.text} delay={14} stagger={2} countUp />
      </Card>
    </Shell>
  </AbsoluteFill>
);

export const OutroScene: React.FC<{ ep: Episode; theme: Theme }> = ({ ep, theme }) => {
  const th = ep.language === "th";
  const cta = ep.cta ?? (th ? "กดติดตาม รับเรื่อง Oh Wow! ทุกวัน" : "Follow for a new Oh Wow! every day");
  const share = th ? "แชร์ให้เพื่อนที่ยังไม่รู้ 👀" : "Send this to someone who didn't know 👀";
  return (
    <Shell>
      <Logo theme={theme} size={150} />
      <KineticText text={cta} theme={theme} fontSize={70} color="white" delay={6} shadow />
      <Pill bg="white" color={theme.text} size={40} delay={14}>
        {ep.handle}
      </Pill>
      <div style={{ fontFamily: FONT_FAMILY, fontWeight: 800, fontSize: 42, color: "white", opacity: 0.95 }}>
        {share}
      </div>
      {ep.source ? (
        <div
          style={{
            fontFamily: FONT_FAMILY,
            fontWeight: 800,
            fontSize: 28,
            color: "white",
            opacity: 0.7,
            textAlign: "center",
          }}
        >
          {th ? "ที่มา: " : "Source: "}
          {ep.source}
        </div>
      ) : null}
    </Shell>
  );
};
