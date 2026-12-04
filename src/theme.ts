export const THEME_NAMES = ["brand", "sunset", "ocean", "lime", "grape", "candy"] as const;
export type ThemeName = (typeof THEME_NAMES)[number];

export type Theme = {
  /** Background gradient, top → bottom. */
  bg: [string, string];
  /** Soft moving blobs behind the content. */
  blobs: [string, string, string];
  /** Highlight color for *words*, the stamp and the progress bar. */
  accent: string;
  /** Text on top of the accent color. */
  onAccent: string;
  /** Card behind body text. */
  card: string;
  text: string;
};

export const THEMES: Record<ThemeName, Theme> = {
  // Official Oh Wow! look: black, white and Wow Orange (see the brand guide).
  brand: {
    bg: ["#0B0B0C", "#141416"],
    blobs: ["#1A1A1C", "#26262A", "#1F1F22"],
    accent: "#FF6B00",
    onAccent: "#0B0B0C",
    card: "rgba(255,255,255,0.97)",
    text: "#0B0B0C",
  },
  sunset: {
    bg: ["#FF5E3A", "#FF2A68"],
    blobs: ["#FFD23F", "#FF8C42", "#B620E0"],
    accent: "#FFE14D",
    onAccent: "#1B1B1F",
    card: "rgba(255,255,255,0.96)",
    text: "#1B1B1F",
  },
  ocean: {
    bg: ["#0061FF", "#00C6FB"],
    blobs: ["#60EFFF", "#2E3192", "#00F5A0"],
    accent: "#FFE14D",
    onAccent: "#0B1A33",
    card: "rgba(255,255,255,0.96)",
    text: "#0B1A33",
  },
  lime: {
    bg: ["#11998E", "#38EF7D"],
    blobs: ["#F9F871", "#00B4DB", "#0F5132"],
    accent: "#FF4D8D",
    onAccent: "#FFFFFF",
    card: "rgba(255,255,255,0.96)",
    text: "#0F2A1E",
  },
  grape: {
    bg: ["#5B21B6", "#DB2777"],
    blobs: ["#F472B6", "#22D3EE", "#7C3AED"],
    accent: "#A3FF12",
    onAccent: "#1A0B2E",
    card: "rgba(255,255,255,0.96)",
    text: "#1A0B2E",
  },
  candy: {
    bg: ["#FF9A9E", "#A18CD1"],
    blobs: ["#FECFEF", "#FAD0C4", "#84FAB0"],
    accent: "#2D2DFF",
    onAccent: "#FFFFFF",
    card: "rgba(255,255,255,0.97)",
    text: "#26164D",
  },
};

export const getTheme = (name: ThemeName, accent?: string): Theme => {
  const t = THEMES[name];
  return accent ? { ...t, accent } : t;
};

/** Layout constants for a 1080×1920 canvas, keeping clear of TikTok/Reels UI. */
export const SAFE = {
  top: 150, // status bar + "Following / For You" tabs
  bottom: 420, // caption, music ticker, comment box
  left: 80,
  right: 150, // like / comment / share buttons
};
