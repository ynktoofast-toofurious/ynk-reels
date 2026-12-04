# YNK Reels

Turn a **ynk-techusa.com article** plus **your voiceover** into a branded 9:16 reel (about 75 to 90 seconds) for Instagram, TikTok and YouTube Shorts.

**Two ways to run it:**
- **In the cloud (laptop can be off):** paste an article link into GitHub Actions and the finished reel lands in Google Drive, `YNK_Reel_Assets/06_Completed_Reels`. See [Run it in the cloud](#run-it-in-the-cloud).
- **On your laptop:** step by step with live preview in Remotion Studio. See [Making a new reel](#making-a-new-reel).

```
article URL ──► 1. fetch ──► 2. script (Claude) ──► 3. your cloned voice (Chatterbox)
                                                        │
                    out/<reel>.mp4 ◄── 5. render (Remotion) ◄── 4. captions (Whisper)
```

Everything visual comes from the YNK brand kit (`public/brand/`, copied from `YNK_Reel_Assets`): navy grid background, cyan glows, logo lockup, icons, evidence tags (Observed / Projected / Committed / Scenario), Montserrat headings and Inter body text, 12px corners. Scene types: **hook, context (the backstory), stat, bars, compare, timeline, points, cta**. Every reel opens with a hook, then a backstory scene that sets up the topic before any numbers. Charts and timelines animate on the exact word you say each number.

A finished example is included: `public/reels/lobito-corridor/` (from the study *The Lobito Corridor: From Mineral Exports to Economic Transformation*). It uses a **placeholder AI voice** until you record yours.

---

## One-time setup on Windows

Open **PowerShell** and install these (accept the defaults):

```powershell
winget install OpenJS.NodeJS.LTS
winget install Python.Python.3.12
winget install Gyan.FFmpeg      # handy for converting audio (Remotion bundles its own copy)
winget install Git.Git
```

Close and reopen PowerShell (or VS Code), then check:

```powershell
node -v      # v20 or newer
python --version
ffmpeg -version
```

Get the project and install its packages:

```powershell
cd $HOME\Documents
git clone https://github.com/ynktoofast-toofurious/ynk-reels.git
cd ynk-reels
npm install
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r pipeline\requirements.txt
pip install -r pipeline\requirements-kokoro.txt     # optional preview voice
```

> Chatterbox (your cloned voice) needs a separate environment because it uses different package versions. On the laptop it's easiest to use the Colab notebook or the cloud workflow for the voice step.

> If PowerShell says scripts are disabled when you activate the venv, run once:
> `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`

Remotion downloads its own headless Chrome the first time you render or open the studio (about 100 MB).

**See the example right away:**

```powershell
npm run studio                       # live preview in the browser, scrub the timeline
npm run render -- lobito-corridor    # writes out\lobito-corridor.mp4
```

On an i7 laptop with 16 GB RAM a 70-second reel takes roughly 5 to 10 minutes. Add `--concurrency=4` to use all cores, or `--concurrency=2` if the laptop gets hot.

---

## Making a new reel

Each reel lives in its own folder, `public/reels/<reel-id>/`. Pick a short id like `glp1-budget`. Activate the venv first in each new terminal: `.\.venv\Scripts\Activate.ps1`.

### 1. Fetch the article

```powershell
python pipeline\fetch_article.py https://ynk-techusa.com/latest/the-glp-1-budget-equation --reel glp1-budget
```

Writes `article.json`. (The site is a React app, so this reads the article's published JSON at `/intelligence/articles/<slug>/en.json`. With a clone of the site repo you can add `--local path\to\YNK-TECHUSA` instead.)

### 2. Write the script with Claude

```powershell
$env:ANTHROPIC_API_KEY = "sk-ant-..."     # from console.anthropic.com
python pipeline\write_script.py --reel glp1-budget --seconds 80
```

Writes `reel.json`: 5 to 7 scenes, each with the **narration** you will say and the **on-screen** numbers, labels, icons and evidence tags. It prints the narration so you can read it over.

**Always review `reel.json`** before recording. Check every number against the article, shorten anything that sounds stiff, and change icons if you like (icon names are the files in `public/brand/icons/`).

No API key? Paste `article.json` into a Claude chat, ask for a reel script in the same format as `public/reels/lobito-corridor/reel.json`, and save the answer as `reel.json`.

### 3. Voiceover

Pick one:

- **Your cloned voice (recommended):** open `colab/chatterbox_narration.ipynb` in Google Colab (File > Upload notebook), set the runtime to T4 GPU, upload your voice sample (see [Recording your voice sample](#recording-your-voice-sample)) and `reel.json`, and download `narration.wav`. Or let the cloud workflow do it.
- **Record it yourself:** read the narration from `reel.json` in one take (phone or USB mic, quiet room), export as WAV or MP3. Ad-libs are fine; the captions follow what you actually say.
- **Quick preview voice** (not you, just to check timing and visuals): `python pipeline\placeholder_tts.py --reel glp1-budget`

Save it as `public/reels/<reel-id>/narration.wav` (`.mp3` and `.m4a` also work).

### 4. Captions and scene timing

```powershell
python pipeline\align_captions.py --reel glp1-budget
```

Runs Whisper (small model, CPU, about 1 to 3 minutes; the first run downloads ~500 MB) to get a time for every word, matches the words to your script so captions keep your spelling, and works out when each scene starts. Writes `captions.json`. Use `--model base` for a faster, rougher pass.

### 5. Render

```powershell
npm run studio                    # preview and scrub
npm run render -- glp1-budget     # out\glp1-budget.mp4 (1080x1920, 30 fps, H.264)
```

Every finished reel is also **saved to Google Drive** in `YNK_Reel_Assets/06_Completed_Reels`, named `<article-date>_<reel-id>.mp4` (re-renders get `_v2`, `_v3`, so nothing is overwritten). See [Saving to Google Drive](#saving-to-google-drive-laptop).

Options: `--no-captions` hides the burned-in captions, `--no-drive` skips the Drive copy. Drop a `music.mp3` in the reel folder for quiet background music (volume 12%, change `musicVolume` in the studio's props panel).

---

## Recording your voice sample

Chatterbox copies your voice from one short recording. Record it once and reuse it for every reel.

- **Length:** 15 to 30 seconds of continuous speech. Under 10 seconds won't sound like you; more than 30 doesn't help.
- **Delivery:** the tone and pace you want in your reels, like explaining something to a friend. Reading a paragraph of one of your articles works well.
- **Room:** quiet, no music, fan or echo. Phone or mic about a hand's width from your mouth, steady volume, no clipping.
- **File:** WAV preferred (MP3 is fine). Trim silence at the start and end.
- **Where it goes:** Google Drive, `YNK_Reel_Assets/voice_sample.wav`. The cloud workflow downloads it from there for each run, so the recording never goes into the GitHub repo. To change your voice, replace that file.

---

## Run it in the cloud

GitHub Actions runs the whole pipeline on GitHub's computers, so your laptop can be off. Each run takes about 15 to 30 minutes, most of it the voice step on CPU. It's free within GitHub's monthly Actions minutes (2,000 minutes on a free account for private repos, unlimited for public ones).

### One-time setup (about 15 minutes)

**1. Voice sample.** Put `voice_sample.wav` in `YNK_Reel_Assets` in Google Drive ([see above](#recording-your-voice-sample)).

**2. Claude API key.** Create a key at [console.anthropic.com](https://console.anthropic.com/settings/keys). In the repo on GitHub, go to **Settings > Secrets and variables > Actions > New repository secret** and add:
- Name `ANTHROPIC_API_KEY`, value: your key (starts with `sk-ant-`).

**3. Google Drive login for the cloud (rclone).** This lets GitHub upload reels of any size into your Drive. On your laptop, in PowerShell:

```powershell
winget install Rclone.Rclone
# reopen PowerShell, then:
rclone config
```

Answer the prompts:
- `n` (new remote), name: **`gdrive`** (exactly this)
- Storage: type `drive` (Google Drive)
- client_id and client_secret: press Enter (leave blank)
- scope: `1` (full access)
- service_account_file: Enter. Edit advanced config: `n`
- Use web browser to authenticate: `y`, then sign in with the Google account that owns YNK_Reel_Assets and click Allow
- Shared Drive: `n`, then `y` to keep the remote, then `q` to quit

Check it works: `rclone lsd gdrive:YNK_Reel_Assets` should list the asset folders, including 06_Completed_Reels.

Then print the config and copy **everything** it shows, from `[gdrive]` down to the line with `token = {...}`:

```powershell
rclone config show gdrive
```

Add it as another repository secret: name `RCLONE_CONFIG`, value: the pasted text. (Treat it like a password: it gives access to that Google Drive.)

### Making a reel from the cloud

1. On GitHub open the repo, then **Actions > Make reel > Run workflow**.
2. Paste the article link, keep **my-voice** (or **placeholder** for a quick free preview voice), and click **Run workflow**.
3. When it turns green, the reel is in [06_Completed_Reels](https://drive.google.com/drive/folders/1vCPRI8xu2Ra2KjXqY9_Jc0A5ySnQmatd) as `<article-date>_<reel-id>.mp4`. The run's page also has a download with the video, script and captions.

The script is written by Claude without a human check in this mode, so watch the reel before posting. If a number or line is off, download the run's files, fix `reel.json`, and re-render on your laptop (or run again).

---

## Saving to Google Drive (laptop)

When you render on your laptop, finished reels go to the **06_Completed_Reels** folder inside `YNK_Reel_Assets` in Google Drive ([open folder](https://drive.google.com/drive/folders/1vCPRI8xu2Ra2KjXqY9_Jc0A5ySnQmatd)). The render script copies the MP4 into your Drive folder on disk, and Google Drive for desktop uploads it. That handles big video files and needs no API keys.

One-time setup:

1. Install Google Drive for desktop: `winget install Google.GoogleDrive`
2. Sign in with the Google account that owns `YNK_Reel_Assets`.
3. Check the folder exists at `G:\My Drive\YNK_Reel_Assets\06_Completed_Reels` (open File Explorer and look for "Google Drive (G:)").

If Drive uses another letter or path, tell the script once (PowerShell, then reopen the terminal):

```powershell
setx YNK_COMPLETED_REELS_DIR "D:\My Drive\YNK_Reel_Assets\06_Completed_Reels"
```

If the folder isn't found, the render still finishes and prints a note. The video stays in `out\`.

---

## Project layout

```
pipeline/
  fetch_article.py     1. article URL -> article.json
  write_script.py      2. article.json -> reel.json (Claude API, structured output)
  make_reel.py         steps 1-4 in one command (used by the cloud workflow)
  chatterbox_tts.py    3. your cloned voice (Chatterbox, CPU or GPU)
  placeholder_tts.py   3. optional preview voice (Kokoro, offline)
  align_captions.py    4. narration + reel.json -> captions.json (faster-whisper)
colab/
  chatterbox_narration.ipynb   3. your cloned voice on a free Colab GPU
src/
  Root.tsx             composition: 1080x1920, 30 fps, length = narration length
  Reel.tsx             background, header, scenes, captions, audio
  scenes/              one component per scene type
  components/          captions, evidence tags, header, background, source line
  brand.ts             colours, fonts, easing, safe zone from brand_tokens.json
public/
  brand/               icons, logos, backgrounds and overlays from YNK_Reel_Assets
  reels/<reel-id>/     article.json, reel.json, narration.wav, captions.json
scripts/render.mjs     npm run render -- <reel-id>
.github/workflows/make-reel.yml   the cloud version: article link -> reel in Google Drive
```

## Tips

- Keep narration to about 200 to 230 words for an 80-second reel, with 40 to 60 of them in the backstory scene.
- The website and brand are spoken letter by letter ("Y N K Tech USA dot com") while captions keep the normal spelling. Add more names to `pipeline/pronounce.py` if the voice says something wrong.
- Text stays inside the platform safe zone (220 px from the top, 380 px from the bottom), so likes, comments and the caption bar never cover it.
- Bar and stat animations trigger when you say the number, so say numbers that appear on screen ("265,000" on screen, "265,000" spoken).
- To restyle, edit `src/brand.ts` and the scene components; Remotion Studio hot-reloads as you save.

## French reels

Add `"lang": "fr"` to a reel.json (see `public/reels/*-fr/`). Then:

- On-screen labels, dates and the end card switch to French (`src/i18n.ts`).
- `placeholder_tts.py` uses the French Kokoro voice `ff_siwis`.
- `chatterbox_tts.py` clones your voice in French with Chatterbox Multilingual (same voice sample).
- Pronunciation fixes for French live in `pipeline/pronounce.py` (e.g. "i grec ène ka Tech U S A point com").
