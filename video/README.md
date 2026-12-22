# Aimagly 1-minute walkthrough (LPYDC)

Playwright captures the real app at 1920×1080, FFmpeg turns the capture into a
**1080p · 30 fps · 60 s `.mp4`** with crossfades, slow zoom/pan holds and burned-in captions.
Nothing here changes the site itself.

| File | What it does |
| --- | --- |
| `capture-video-assets.mjs` | Drives the site and saves screenshots plus 30 fps frame sequences (incl. the 3D map orbit / tilt / zoom / pan). |
| `build-video.sh` | Encodes the segments, crossfades the scenes, burns in `captions.srt`, writes the mp4. |
| `captions.srt` | Timed subtitles that match the approved script. |

## Run it

From the repo root:

```bash
# 1. one-time setup
npm install
npm install --no-save playwright          # does not touch package.json
npx playwright install chromium
# ffmpeg 5+ with libass (macOS: brew install ffmpeg · Ubuntu: sudo apt install ffmpeg)
# Optional: install the Inter font so captions match the site

# 2. start the app (a production build is smoother than `next dev`)
npm run build && npm start               # http://localhost:3000

# 3. in a second terminal: capture, then build
node video/capture-video-assets.mjs
bash video/build-video.sh                 # -> video/aimagly-walkthrough.mp4
```

To film the live site instead: `BASE_URL=https://<your-vercel-url> node video/capture-video-assets.mjs`.

The capture takes a few minutes on a laptop with a GPU (it records ~1,900 frames). On a machine
without a GPU add `SOFTWARE_GL=1`; it works, just slower.

## Timeline (matches `captions.srt`)

| Time | Scene | On screen |
| --- | --- | --- |
| 0:00–0:09 | `01-hero` | Hero "See Mongolia clearly." slow push-in, then scroll to the sticky navbar and showcase |
| 0:09–0:13.5 | `02-showcase` | Relief → NDVI → Risk pills on the compact map, cursor presses **Open Map** |
| 0:13.5–0:25 | `03-map` | Full 3D map: wide view, orbit ~90°, NDVI layer, low tilt across the ridges, zoom, pan to **Selenge** then **Dornogovi**, Risk layer |
| 0:25–0:31 | `04-pillars` | The three scroll-locked pillars |
| 0:31–0:35 | `05-spotlight` | Aimag Spotlight: Selenge, Dornogovi, Khuvsgul, Ulaanbaatar |
| 0:35–0:47 | `06-lesson` | Lesson, 2D diagram and 3D Lab tabs, quiz, saved ✓ badge |
| 0:47–0:51.5 | `07-language` | `EN \| MN` toggle |
| 0:51.5–1:00 | `08-about` | About & Feedback (`aimaglymongolia@gmail.com`), form, footer |

Screenshots of every section are also saved to `video/assets/shots/` (`01-hero.png` … `23-footer.png`).

## Handy options

```bash
# Re-capture one or two scenes only, then rebuild
ONLY=03-map node video/capture-video-assets.mjs
bash video/build-video.sh

# Add a voice track (it is trimmed to 60 s)
VOICEOVER=voiceover.mp3 bash video/build-video.sh

# Captions as a separate file only (no burn-in), higher quality, custom output
NO_CAPTIONS=1 CRF=16 OUT=video/clean.mp4 bash video/build-video.sh

# Inter is not installed system-wide
FONTS_DIR=/path/to/Inter bash video/build-video.sh
```

Other capture options: `HEADED=1` to watch it run, `NO_CURSOR=1` to hide the on-screen pointer,
`FILM_TEXT=0` to keep the lessons/About text at its normal size (by default it is scaled ~1.3x so it reads at 1080p), `OUT_DIR=…` to write the assets somewhere else.

## Editing the timing or the words

- Caption text and times: edit `captions.srt`, then run `build-video.sh` again (no re-capture needed).
- Scene lengths: change `T` for a scene in `capture-video-assets.mjs` (they must add up to 60) and re-capture.
- Crossfade length: `XFADE` at the top of the capture script (0.4 s).

## Troubleshooting

- **Blank 3D map / "could not load"**: add `SOFTWARE_GL=1`, or run with `HEADED=1` on a machine with a GPU.
- **Captions in the wrong font**: install Inter or pass `FONTS_DIR`.
- **`ffmpeg lacks the 'subtitles' filter`**: your ffmpeg was built without libass; use the Homebrew/apt build.
- **Port already in use**: pass `BASE_URL=http://localhost:<port>`.
