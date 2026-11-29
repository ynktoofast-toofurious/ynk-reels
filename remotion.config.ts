import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(92);
Config.setOverwriteOutput(true);
// Instagram/TikTok friendly output
Config.setCodec("h264");
Config.setPixelFormat("yuv420p");
