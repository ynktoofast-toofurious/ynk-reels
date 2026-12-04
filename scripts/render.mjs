// Render a reel to out/<reel-id>.mp4
//   npm run render -- lobito-corridor
//   npm run render -- lobito-corridor --no-captions
//   npm run render -- lobito-corridor --no-drive     (don't copy to Google Drive)
// Extra flags after the reel id are passed to `remotion render` (e.g. --concurrency=2).
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

// Finished reels are copied here: the 06_Completed_Reels folder in Google Drive, synced by
// Google Drive for desktop. Override with the YNK_COMPLETED_REELS_DIR environment variable.
const DEFAULT_DRIVE_DIRS = [
  "G:\\My Drive\\YNK_Reel_Assets\\06_Completed_Reels",
  "H:\\My Drive\\YNK_Reel_Assets\\06_Completed_Reels",
];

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
const skipDrive = rest.includes("--no-drive");
const flags = rest.filter((f) => f !== "--no-captions" && f !== "--no-drive");

const args = ["remotion", "render", "src/index.ts", "Reel", join("out", `${reelId}.mp4`), `--props=${JSON.stringify(props)}`, ...flags];
console.log(`Rendering ${reelId}${music ? ` with ${music}` : ""}...`);
const r = spawnSync("npx", args, { stdio: "inherit", shell: process.platform === "win32" });
if (r.status !== 0) process.exit(r.status ?? 1);

// Save the finished reel to Google Drive (Completed Reels).
if (!skipDrive) {
  const driveDir = process.env.YNK_COMPLETED_REELS_DIR || DEFAULT_DRIVE_DIRS.find((d) => existsSync(d));
  if (!driveDir || !existsSync(driveDir)) {
    console.warn(
      "\nNot copied to Google Drive: Completed Reels folder not found." +
        "\nInstall Google Drive for desktop, or set YNK_COMPLETED_REELS_DIR (see README, 'Saving to Google Drive').",
    );
  } else {
    // Organized as <Language>/<date>/, e.g. French/2026-11-24/2026-11-24_lobito-corridor_FR.mp4
    const reel = JSON.parse(readFileSync(join(folder, "reel.json"), "utf8"));
    const date = reel.article?.date || new Date().toISOString().slice(0, 10);
    const lang = reel.lang || "en";
    const base = reelId.replace(/-fr$/, "");
    const dir = join(driveDir, lang === "fr" ? "French" : "English", date);
    mkdirSync(dir, { recursive: true });
    const stem = `${date}_${base}${lang === "fr" ? "_FR" : ""}`;
    let name = `${stem}.mp4`;
    for (let v = 2; existsSync(join(dir, name)); v++) name = `${stem}_v${v}.mp4`;
    copyFileSync(join("out", `${reelId}.mp4`), join(dir, name));
    console.log(`\nSaved to Google Drive: ${join(dir, name)}`);
  }
}
