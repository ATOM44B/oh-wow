import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { FONT_FAMILY } from "../fonts";
import type { Theme } from "../theme";

type Token = {
  text: string;
  highlight: boolean;
  /** First / last word of a highlighted phrase (for one continuous marker). */
  groupStart?: boolean;
  groupEnd?: boolean;
  /** Punctuation glued right after the word, e.g. "triangle" + "?" */
  suffix?: string;
  /** Final text of a counting number (reserves its width). */
  finalText?: string;
};

/** Splits "plain *highlighted words* plain" into word tokens. */
export const tokenize = (text: string): Token[] => {
  const parts = text.split(/(\*[^*]+\*)/g).filter(Boolean);
  const tokens: Token[] = [];
  for (const part of parts) {
    const highlight = part.startsWith("*") && part.endsWith("*");
    let clean = highlight ? part.slice(1, -1) : part;
    // Text touching the end of a highlight ("*car*!") sticks to that word.
    const prev = tokens[tokens.length - 1];
    if (!highlight && prev && /^\S/.test(clean)) {
      const m = clean.match(/^\S+/)!;
      prev.suffix = (prev.suffix ?? "") + m[0];
      clean = clean.slice(m[0].length);
    }
    const words = clean.split(/\s+/).filter(Boolean);
    words.forEach((w, i) =>
      tokens.push({
        text: w,
        highlight,
        groupStart: highlight && i === 0,
        groupEnd: highlight && i === words.length - 1,
      }),
    );
  }
  return tokens;
};

/**
 * Word-by-word pop-in text. Words wrapped in *asterisks* get a marker highlight.
 * Long unspaced runs (Thai) fade in as one inline block so the browser can line-break them.
 */
export const KineticText: React.FC<{
  text: string;
  theme: Theme;
  fontSize: number;
  color: string;
  delay?: number;
  stagger?: number;
  shadow?: boolean;
  align?: "center" | "left";
  /** Highlighted numbers like *915,103,765* count up from 0. */
  countUp?: boolean;
}> = ({ text, theme, fontSize, color, delay = 0, stagger = 2.5, shadow = false, align = "center", countUp = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tokens = tokenize(text);

  return (
    <div
      style={{
        fontFamily: FONT_FAMILY,
        fontWeight: 800,
        fontSize,
        lineHeight: 1.22,
        color,
        textAlign: align,
        textShadow: shadow ? "0 6px 0 rgba(0,0,0,0.22), 0 10px 30px rgba(0,0,0,0.25)" : undefined,
        lineBreak: "strict",
        fontVariantNumeric: "tabular-nums",
      }}
    >
      {tokens.map((t0, i) => {
        let tok = t0;
        const s = spring({ frame: frame - delay - i * stagger, fps, config: { damping: 12, stiffness: 180 } });
        const long = [...tok.text].length > 14;
        let shown = tok.text;
        const num = tok.text.match(/^([^\d]*)([\d,]+)([^\d]*)$/);
        if (countUp && tok.highlight && num && num[2].replace(/,/g, "").length >= 3) {
          const target = Number(num[2].replace(/,/g, ""));
          const start = delay + i * stagger;
          const p = interpolate(frame, [start, start + 1.6 * fps], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.out(Easing.cubic),
          });
          const v = Math.round(target * p).toLocaleString("en-US");
          // Keep the final width so the line doesn't jump while counting.
          shown = num[1] + v + num[3];
          tok = { ...tok, text: shown, finalText: t0.text };
        }
        const style: React.CSSProperties = {
          opacity: Math.min(1, s * 1.4),
          display: long ? "inline" : "inline-block",
          transform: long ? undefined : `translateY(${(1 - s) * 40}px) scale(${0.7 + 0.3 * s})`,
          marginRight: "0.25em",
        };
        if (tok.highlight) {
          // Words inside one *phrase* share a continuous marker: inner edges
          // are square and the word gap lives inside the colored padding.
          const r = "0.18em";
          Object.assign(style, {
            color: theme.onAccent,
            background: theme.accent,
            paddingLeft: tok.groupStart ? "0.18em" : 0,
            paddingRight: tok.groupEnd ? "0.18em" : "0.25em",
            marginRight: tok.groupEnd ? "0.25em" : 0,
            borderRadius: `${tok.groupStart ? r : 0} ${tok.groupEnd ? r : 0} ${tok.groupEnd ? r : 0} ${tok.groupStart ? r : 0}`,
            boxDecorationBreak: "clone",
            WebkitBoxDecorationBreak: "clone",
            textShadow: "none",
          });
        }
        const content = tok.finalText ? (
          <span style={{ position: "relative", display: "inline-block" }}>
            <span style={{ visibility: "hidden" }}>{tok.finalText.replace(/\d/g, "0")}</span>
            <span style={{ position: "absolute", left: 0, right: 0, top: 0, textAlign: "center" }}>{tok.text}</span>
          </span>
        ) : (
          tok.text
        );
        if (tok.suffix) {
          // Keep the punctuation outside the marker but on the same line.
          return (
            <span key={i} style={{ display: "inline-block", whiteSpace: "nowrap", marginRight: "0.25em", opacity: style.opacity, transform: style.transform }}>
              <span style={{ ...style, opacity: 1, transform: undefined, marginRight: 0 }}>{content}</span>
              <span>{tok.suffix}</span>
            </span>
          );
        }
        return (
          <span key={i} style={style}>
            {content}
          </span>
        );
      })}
    </div>
  );
};
