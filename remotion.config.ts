// Remotion CLI config — applies to `npm run dev` and `npx remotion render`.
// https://www.remotion.dev/docs/config
import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(92);
Config.setCodec("h264");
Config.setCrf(18); // high quality; TikTok/Reels re-encode anyway
Config.setPixelFormat("yuv420p"); // maximum compatibility for social apps
Config.setOverwriteOutput(true);
