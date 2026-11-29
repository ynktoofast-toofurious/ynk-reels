// Render a reel to out/<reel-id>.mp4
//   npm run render -- lobito-corridor
//   npm run render -- lobito-corridor --no-captions
// Extra flags after the reel id are passed to `remotion render` (e.g. --concurrency=2).
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";

const [reelId, ...rest] = process.argv.slice(2);
if (!reelId) {
  console.error("Usage: npm run render -- <reel-id> [--no-captions] [remotion flags]");
  process.exit(1);
}
const folder = join("public", "reels", reelId);
for (const f of ["reel.json", "captions.json"]) {
  if (!existsSync(join(folder, f))) {
    console.error(`Missing ${join(folder, f)}. See README step ${f === "reel.json" ? 2 : 4}.`);
    process.exit(1);
  }
}
const props = { reelId, showCaptions: !rest.includes("--no-captions") };
const music = ["music.mp3", "music.m4a", "music.wav"].find((m) => existsSync(join(folder, m)));
if (music) props.music = `reels/${reelId}/${music}`;
const flags = rest.filter((f) => f !== "--no-captions");

const args = ["remotion", "render", "src/index.ts", "Reel", join("out", `${reelId}.mp4`), `--props=${JSON.stringify(props)}`, ...flags];
console.log(`Rendering ${reelId}${music ? ` with ${music}` : ""}...`);
const r = spawnSync("npx", args, { stdio: "inherit", shell: process.platform === "win32" });
process.exit(r.status ?? 1);
