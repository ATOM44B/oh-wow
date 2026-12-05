import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { HAND_FONT, INK, MARKER } from "./ink";

type Unit = { text: string; highlight: boolean; suffix?: string };

/** "plain *marked phrase* plain" → word units; a marked phrase stays one unit. */
const units = (text: string): Unit[] => {
  const out: Unit[] = [];
  for (const part of text.split(/(\*[^*]+\*)/g).filter(Boolean)) {
    if (part.startsWith("*") && part.endsWith("*")) {
      out.push({ text: part.slice(1, -1), highlight: true });
      continue;
    }
    let rest = part;
    const prev = out[out.length - 1];
    if (prev && /^\S/.test(rest)) {
      const m = rest.match(/^\S+/)!;
      prev.suffix = (prev.suffix ?? "") + m[0];
      rest = rest.slice(m[0].length);
    }
    for (const w of rest.split(/\s+/).filter(Boolean)) out.push({ text: w, highlight: false });
  }
  return out;
};

/** Handwritten caption: words pop in, marked phrases get an orange marker swipe. */
export const DoodleText: React.FC<{ text: string; size: number; at?: number; color?: string; align?: "center" | "left" }> = ({
  text,
  size,
  at = 0,
  color = INK,
  align = "center",
}) => {
  const frame = useCurrentFrame();
  const list = units(text);
  let t = at;
  return (
    <div style={{ fontFamily: HAND_FONT, fontWeight: 700, fontSize: size, lineHeight: 1.28, color, textAlign: align }}>
      {list.map((u, i) => {
        const start = t;
        t += u.highlight ? 5 : 2.4;
        const o = interpolate(frame, [start, start + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const swipe = interpolate(frame, [start + 3, start + 13], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const word = u.highlight ? (
          <span
            style={{
              backgroundImage: `linear-gradient(${MARKER}, ${MARKER})`,
              backgroundRepeat: "no-repeat",
              backgroundSize: `${swipe}% 42%`,
              backgroundPosition: "0 88%",
              boxDecorationBreak: "clone",
              WebkitBoxDecorationBreak: "clone",
              padding: "0 0.08em",
            }}
          >
            {u.text}
          </span>
        ) : (
          u.text
        );
        return (
          <React.Fragment key={i}>
            <span
              style={{
                opacity: o,
                display: u.highlight ? "inline" : "inline-block",
                transform: u.highlight ? undefined : `translateY(${(1 - o) * 14}px) rotate(${(1 - o) * -4}deg)`,
              }}
            >
              {word}
              {u.suffix ?? ""}
            </span>{" "}
          </React.Fragment>
        );
      })}
    </div>
  );
};
