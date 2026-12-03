import React from "react";
import { AbsoluteFill } from "remotion";
import { Background } from "./components/Background";
import { Logo } from "./components/Logo";
import { renderIcon } from "./components/Emoji";
import { FONT_FAMILY } from "./fonts";
import type { Episode } from "./schema";
import { getTheme, SAFE } from "./theme";

/** Static cover image (use as the TikTok / Reels cover frame). */
export const Thumbnail: React.FC<Episode> = (ep) => {
  const theme = getTheme(ep.theme, ep.accent);
  return (
    <AbsoluteFill>
      <Background theme={theme} />
      <AbsoluteFill
        style={{
          padding: `${SAFE.top + 40}px ${SAFE.right - 40}px ${SAFE.bottom - 80}px`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 50,
        }}
      >
        <Logo theme={theme} size={110} />
        <div style={{ fontFamily: FONT_FAMILY, fontSize: 340, lineHeight: 1, filter: "drop-shadow(0 20px 30px rgba(0,0,0,.3))" }}>
          {renderIcon(ep.emoji, 300) ?? ep.emoji}
        </div>
        <div
          style={{
            fontFamily: FONT_FAMILY,
            fontWeight: 900,
            fontSize: 112,
            width: "100%",
            lineHeight: 1.22,
            color: "white",
            textAlign: "center",
            textShadow: "0 8px 0 rgba(0,0,0,0.25)",
          }}
        >
          {ep.hook.split(/(\*[^*]+\*)/g).map((part, i) =>
            part.startsWith("*") && part.endsWith("*") ? (
              <span
                key={i}
                style={{
                  background: theme.accent,
                  color: theme.onAccent,
                  padding: "0 .15em",
                  borderRadius: ".15em",
                  textShadow: "none",
                  boxDecorationBreak: "clone",
                  WebkitBoxDecorationBreak: "clone",
                }}
              >
                {part.slice(1, -1)}
              </span>
            ) : (
              <React.Fragment key={i}>{part}</React.Fragment>
            ),
          )}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
