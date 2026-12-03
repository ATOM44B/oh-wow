// Fonts are bundled from npm (@fontsource/kanit), so renders never depend on
// Google Fonts being reachable. Kanit covers Latin + Thai.
import { loadFont } from "@remotion/fonts";
import { continueRender, delayRender } from "remotion";
import latin800 from "@fontsource/kanit/files/kanit-latin-800-normal.woff2";
import latin900 from "@fontsource/kanit/files/kanit-latin-900-normal.woff2";
import thai800 from "@fontsource/kanit/files/kanit-thai-800-normal.woff2";
import thai900 from "@fontsource/kanit/files/kanit-thai-900-normal.woff2";

export const FONT_FAMILY =
  '"Kanit", "Noto Color Emoji", "Apple Color Emoji", "Segoe UI Emoji", sans-serif';

const THAI_RANGE = "U+02D7, U+0303, U+0331, U+0E01-0E5B, U+200C-200D, U+25CC";
const LATIN_RANGE =
  "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD";

const handle = delayRender("Loading Kanit font");

Promise.all([
  loadFont({ family: "Kanit", url: latin800, weight: "800", unicodeRange: LATIN_RANGE }),
  loadFont({ family: "Kanit", url: latin900, weight: "900", unicodeRange: LATIN_RANGE }),
  loadFont({ family: "Kanit", url: thai800, weight: "800", unicodeRange: THAI_RANGE }),
  loadFont({ family: "Kanit", url: thai900, weight: "900", unicodeRange: THAI_RANGE }),
])
  .then(() => continueRender(handle))
  .catch((err) => {
    console.error("Font failed to load", err);
    continueRender(handle);
  });
