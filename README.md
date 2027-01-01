# reel-maker

Code-driven production pipeline for animated history Instagram Reels (1080×1920, 30 fps).
One `storyboard.json` per reel drives everything: narration, art, animation, captions, SFX and the final mix.

```
reels/<id>/storyboard.json ──► voice.mjs ──► words.json + voice.wav   (ElevenLabs, word timestamps, tightened pauses)
                          ├──► images.mjs ─► bg-<scene>.png            (OpenAI, environment plates only)
                          └──► resolve.mjs ► timeline.json             (scenes + cues → absolute seconds)
timeline.json ──► mix.py ──► mix.wav     (music ducked under voice, SFX on cues, −14 LUFS / −1 dBTP)
              └─► Remotion "Reel" ──► out/<id>/<id>.mp4 + qa/contact-sheet.png
```

The production brief and style analysis live in the project files (`reel-production-system.md`,
`editing-style.md`). The brand rules are in [docs/BRAND.md](docs/BRAND.md); the full animation style guide (art style,
measured colors, characters, text, camera, transitions, composition) is [docs/STYLE-GUIDE.md](docs/STYLE-GUIDE.md). Read
[docs/REEL-IMPROVEMENTS.md](docs/REEL-IMPROVEMENTS.md) (January 2027 rules and tests) before any new storyboard.
Read it before storyboarding a reel.

## Setup

```bash
npm install
pip install numpy scipy          # audio synthesis + pause tightening
cp .env.example .env             # add ELEVENLABS_API_KEY and OPENAI_API_KEY (never commit .env)
```

Needs `ffmpeg`. In a container without Remotion's own browser, set `REMOTION_BROWSER` to a
chrome-headless-shell binary (the render script finds the Playwright one automatically).

## Commands

| Command | What it does |
|---|---|
| `npm run voices` | List ElevenLabs voices and resolve the preferred one ("Spuds Oxley"; adds it from the voice library if needed) |
| `npm run voice -- <id>` | TTS with timestamps → `public/reels/<id>/voice.wav`, `reels/<id>/words.json` |
| `npm run images -- <id>` | Generate image backgrounds for scenes with `background.kind = "image"` |
| `npm run render -- <id>` | Full pipeline: voice → images → resolve → mix → render → mux → QA contact sheet |
| `npm run render -- <id> --skip-voice --skip-images` | Re-render after editing visuals only |
| `npm run render -- <id> --safe` | Draws the Instagram UI zones and 4:5 / 1:1 crops on top, for checking layout |
| `npm run sfx` | Re-synthesise the in-house SFX and music library |
| `node scripts/elevenlabs_audio.mjs` | Generate the ElevenLabs SFX/music listed in `audio-library/elevenlabs-manifest.json` |
| `npm run qa -- <id>` | Sync QA: every date / number / month on screen must be said at that moment; lines that name a thing must show it; sparse scenes warn (`--strict`, `--static`). Runs automatically in `save()` and `render` |
| `python3 scripts/asr_check.py <id> [audio]` | Speech-to-text of the real narration → `reels/<id>/asr.json`, so QA catches a take that misreads a number |
| `npm run studio` | Remotion Studio for live preview (default props: the test reel) |
| `npx remotion still src/index.ts CharacterSheet out/sheet.png --props='{"spec":{...}}'` | Character reference sheet |
| `npm run test-render` | Pipeline self-test with an offline espeak voice (no API calls) |

## Writing a storyboard

See `reels/_test/storyboard.json` for a working example and `src/lib/types.ts` for every field.

- **No hand timing.** Each scene has its `narration`; scene boundaries come from the TTS word timestamps.
- **Cues anchor to words**: `"onWord": "betrayed"` fires on the first matching word in that scene. `"at": 1.2` is seconds from scene start.
- `[beat]` in narration inserts a deliberate silence (0.55 s; `[pause 0.8]` for a custom length). `pauseAfter` adds silence after a scene, e.g. before a reveal.
- Long natural pauses are tightened to 0.38 s after sentences, 0.22 s after commas, 0.28 s elsewhere (`--max-gap` etc. to change), and no natural pause is ever longer than 0.8 s (`--max-pause`).
- `delivery` per scene: `light`, `normal`, `tense`, `action`, `weighty`, `punchline` (or explicit `{speed, stability, style, gapScale, gainDb}`). Weighty is lower and about 2 dB quieter with more pauses; action is run-on and 1 dB louder. Numbers come from the reference-reel analysis in editing-style.md section 13.
- `scripts/analyze_reference.py <video> [--lang hi]` measures a reel's pace, pauses, pitch, loudness, music bed, SFX hits and cuts, and transcribes it. Use it on reference reels and as QA on our own renders.
- Per scene: `background`, `camera` (push-in, pull-out, pan, rise, drift, shake on a word), `characters` (expression, pose, entrance, mid-scene `react`, lip-flap with `talking`), `crowds`, `labels` (tape labels), `stamp` (the signature date stamp), `punch` (big word), `map` (land shapes, self-drawing routes, markers), `impactOnWord`, `transition` (cut, ink, whip, flash), `sfx`.
- Automatic SFX: transitions get whooshes, stamps get the stamp hit, punches pop, impacts boom, labels/routes/markers/reactions get small cues. Set `"autoSfx": false` to turn off.
- `keywords` / `keywordsAlt` are highlighted in captions (accent orange / teal).
- **Set dressing** (`background.addDressing` / `background.dressing`, packs in `src/brand/dressing.json`, preview in `docs/dressing-packs.jpg`): horizon trees, grass, rocks, birds, poles, skyline, dunes, palms, distant smoke, ice floes, frames/clock/lamp/papers, ferns, vines, rain, snow, fog, fireflies, motes, embers, bubbles, sandbags, barbed wire, wave crests, rubble. Every background kind has defaults.
- **On-screen facts come from the narration** (docs/STYLE-GUIDE.md section 15): a date, number or month on screen must be spoken while it shows. Add `"qa": "reason"` to an element only for a deliberate exception.

## Audio

`audio-library/` holds the sound library; every file's source and licence is logged in
[audio-library/LICENSES.md](audio-library/LICENSES.md). The mixer finds files by name in
`sfx/`, `music/` and their `elevenlabs/`, `pixabay/`, `other/` subfolders.

Mix chain: voice high-pass, presence EQ and light compression; music looped to length, faded and
side-chain ducked about 8 dB under speech; SFX at cue times; limiter; two-pass loudnorm to
−14 LUFS integrated, true peak ≤ −1 dBTP. The mixer prints the measured result.

## Voice (chosen 2026-12-03)

Default narration: **Gemini 3.1 Flash TTS, voice Algenib** (deep, gravelly), sped up 8% (nikhi: +20% was too fast; keep it a bit slow), with per-line acting directions from `reels/<id>/voice-directions.json`. Picked by nikhi from a blind-ish test against Gemini 3.8 (Indian storyteller), Kokoro and ElevenLabs George. `--provider elevenlabs|kokoro` still work. Free Gemini key: 10 TTS requests/day per model (a reel takes about 6). QA with `node scripts/critic.mjs <id> <audio-or-video>`.

## Status of external services (2026-12-03)

- **ElevenLabs:** key works on the **free plan** (10,000 credits/month). TTS with timestamps and sound effects work. "Spuds Oxley - Grandpa" (`NOpBlnGInO9m6vDvFkFC`) is in the account, but ElevenLabs does not allow library voices over the API on the free plan, and the Music API needs a paid plan. Free-plan output is also non-commercial with attribution required. Until upgrading, `ELEVENLABS_VOICE_ID` can point at a premade voice (the test used George, `JBFqnCBsd6RMkjVDRZzb`).
- **OpenAI images:** key works, but the account has no API credits (HTTP 429 `insufficient_quota`). Image scenes fall back to drawn backgrounds until credits are added.
- **Pixabay:** blocks automated downloads (HTTP 403), so the library is in-house synthesised plus ElevenLabs SFX.

## Scene objects (added for the Pig War reel)

`objects` in a scene places drawn set pieces: `ship` (variant `uk`/`us`, `bob`, `drift`, `fireOnWord`), `cannon` (`fireOnWord` adds smoke and a cannon SFX),
`potatoes`, `cabin`, `flag` (`us`/`uk`), `grave` (`text`, `|` for a new line), `bottle`, `coin` (`text`), `fence`, `island`, `smoke`.
Each takes `x`, `y` (bottom centre), `scale`, `facing`, `enter` and an optional `onWord`/`at`; `behind: false` draws it in front of characters.
Characters also gained `animal: "pig"`, `ghost` (halo, floating), headgear `wide-hat` / `pickelhaube`, props `rifle` / `telescope`; punches take `y`.
`node scripts/stills.mjs <props.json> <outdir> <frames>` renders half-res QA stills without a full render.

## Added for the Thumba rocket reel (`bicycle-rocket`)

- Objects: `bicycle` (variant `cargo` carries a rocket nose cone; wheels spin when it slides or drifts), `rocket` (sounding rocket on a launch rail; `fireOnWord`/`fireAt` = lift-off with flame and smoke), `church`, `palm`, `glowcloud` (spreading orange sodium cloud), `moon`, `lander` (`fireAt` = time of touchdown; hovers with a burn before it, dust after), `newspaper` (cartoon page, `text` = masthead), `planet` (Mars with an orbiting probe).
- Backgrounds `space` and `lunar`; headgear `mitre`.
- Storyboard `voiceSpeed`: multiplies every scene's TTS speed (George reads slowly; capped at 1.2).
- Storyboard `scoreLufs`: each score cue is matched to this loudness before its `gainDb`, so cues from different sources sit at the same level (ElevenLabs cues can differ by 25+ dB).
- Storyboard `autoSfx: false`: only the story SFX you place play (no automatic whooshes and pops), as the reference reels do. The automatic cannon sound now fires only for `cannon` and `ship` objects.
- Punch words shrink with their length so long words stay on screen.

## Added for the Onoda reel (`onoda`)

- Background `jungle` (canopy, trunks, vines, light shafts; `"color": "night"` for a moonlit version).
- Objects: `plane` (propeller plane, fly it across with `drift`), `leaflets` (paper sheets fluttering down from the top of a 900 × 1200 box; anchor it at the ground), `bush` (swaying jungle fern), `books` (bookshop shelf), `letter` (envelope with a family photo), and newspaper variant `order` (a telegram-style sheet headed "ORDERS"; `text` lines split by `|`).
- Gemini retakes stop once a take is within `VOICE_MAX_BAD` (default 0.1) word mismatch, so a misheard name doesn't burn the 10-request daily quota.
- `scripts/reshape.py voice-raw.wav words-raw.json edits.json out.wav out-words.json` re-performs single lines after TTS (WORLD vocoder): an F0 contour (`pitch: [1.1, 1.16, 0.9]`), `tempo` and `gainDb` per word span, with word times shifted to match. Use it when the TTS quota is gone or a line reads flat. Then run `tighten.py` on its output.
- `scripts/smooth.py voice.wav words.json plan.json out.wav out-words.json` evens out pace (rubberband time-stretch to a target wpm per word span) and level across stitched TTS takes; run before tighten.py.

## Onoda rev 4: one continuous ElevenLabs take (2026-12-04)

- Narration is a single Eleven v4 take with inline acting tags (`reels/onoda/el/script-v4.txt`), voice "Obsidian" (deep, gravelly storyteller, ElevenLabs library voice `acrqYoDVmcpJemOxjC39`), made through the ElevenLabs connector. Signed download URLs (elevenlabsusercontent.com) are blocked here; download via `GET https://api.elevenlabs.io/v1/history/<historyItemId>/audio` with the API key instead.
- `scripts/ride.py` evens out sentence-to-sentence loudness jumps (keeps ~45% of each line's deviation, ramps sit in the gaps) and trims silences from their middle with 25 ms crossfades. It never touches pitch or tempo, so the take keeps its studio quality. Word times come from `align.py`.

## Added for the Arkhipov reel (`arkhipov`)

- Backgrounds `underwater` (`"color": "deep"` darker) and `subinterior` (submarine compartment with a pulsing red emergency lamp; `"color": "calm"` = steady pale light).
- Objects: `submarine` (`variant: "surfaced"`), `destroyer`, `depthcharge` (sinks, bursts at `fireOnWord`), `torpedo` (nuclear, pulses red from `fireOnWord`), `thermometer` (`text` = degrees), `globe` (red alarm glow from `fireOnWord`); newspaper variant `news` (header "NEWS · 2002").
- In-house SFX: `sonar-ping`, `depth-charge`, `klaxon`, `hull-creak`.
- `ride.py` reads the quiet (weighty) words from `RIDE_QUIET` (comma-separated). It trims silences, so add a deliberate beat (e.g. before a one-word reveal) afterwards by inserting silence and shifting words.json.
- A new ElevenLabs account needs its API key in `.env` with **History** read permission: the connector generates the take, and the audio is downloaded via `/v1/history/<id>/audio`.

## Added for the Yamaguchi reel (`yamaguchi`): expressions that follow the story

- `react` can be a **list**: `[{"expression": "shocked", "onWord": "morning"}, {"expression": "terrified", "onWord": "flash...", "pose": "arms-up"}]`. Each cue can also switch `tears`, `sweat`, `anger` on/off, and `pop: false` skips the squash for quiet changes (grief → tender).
- Faces **morph** over 0.25 s between expressions (brows, lids, pupils interpolate; mouth and eye style switch halfway).
- New expressions: `terrified` (tall scream mouth, tiny pupils, tremble), `pain` (eyes squeezed shut), `grief` (heavy lids, trembling mouth, eyes down), `relieved` (closed happy eyes, soft smile, blush), `tender`, `skeptical` (one brow up), `exhausted`, `hopeful`.
- **Bug fix:** eyebrows were mirrored, so `angry` looked worried and `sad`/`scared` looked angry. Re-rendering an older reel will now show the intended brows.
- Characters take `onWord`/`at` to appear mid-scene, and `bandage: true` (head wrap drawn under the brows + cheek dressing).
- `onWord: "word#2"` targets the second occurrence of a word in a scene.
- Scene `whiteoutOnWord`: atomic-flash white-out (burns to white, holds, fades over ~1.9 s).
- Backgrounds: `town` (1940s Japanese street; `color`: `ruins`, `night`, `rubble`), `office`, `tunnel`. Objects: `mushroom` (grows over 2.6 s; `variant: "far"`), `train` (`variant: "night"`), `rubble`, `ointment`, `parachute`; objects take `fall` (px/s).
- Keep faces above the caption line (`CAPTION_Y` 1330): put feet around y 1290 so expressions stay readable.

## Added for the Noor Inayat Khan reel (`noor`): Gemini voice in one take, no ElevenLabs

- `scripts/gemini_take.mjs <prompt.txt> <out.wav>`: one continuous Gemini TTS take of the whole script from a director's prompt (default model gemini-3.1-flash-tts-preview, voice Algenib).
- `scripts/gemtrim.py in.wav words.json out.wav out-words.json`: shortens a take's pauses by punctuation (cuts from the middle of each silence, so breaths stay) and evens sentence loudness. No pitch or tempo change. `--hold word=secs` forces a beat. Gemini 3.1 leaves ~0.9 s gaps whatever the prompt says, so this is needed.
- `scripts/compare_takes.mjs a.mp3 b.mp3 ...` (Gemini compares takes), `scripts/review_video.mjs <mp4>` (full-reel review), `scripts/cover.mjs <id>` (renders `reels/<id>/cover-props.json` to `out/<id>/cover.png`).
- Backgrounds `paris` (`color`: `dusk`, `night`), `cell` (`dark`), `study`. Objects `radio` (`variant: on|dead`, or transmits from `fireOnWord`), `storybook` (`text` with `|` line breaks, `variant: dim`), `chains`, `desk`, `doves`, `wire`.
- In-house music `fairytale`, `fairytale-reprise`, `spy-pulse`, `requiem` and SFX `chain-clank`, `morse`, `plane-drone`, `cell-door` (all code-generated, no ElevenLabs). Lyria via the Gemini key is not on the free tier.

## Added for the Navy Day reel (`navyday`, Operation Trident 1971)

- Background `sea` with `color: "night"` (moonlit sea) or `"fire"` (burning harbour glow on the horizon).
- Objects: `missileboat` (Osa-class boat with four missile containers and the 1971 Indian naval ensign; `fireOnWord` launches a missile; `text` = pennant number), `missile` (Styx with flame and smoke trail; move it with `drift`), `oiltanks` (explode and burn one after another from `fireOnWord`), `cargo` (ammunition ship that blows apart on `fireOnWord`). `destroyer` now burns from `fireOnWord`, sinks below the waterline `sinkAfter` seconds later, takes hull `text` and `variant: "india"`. Flag variants `navy` (1950–2001 Indian naval ensign) and `pak`.
- Scene `endCard: {title, sub, onWord}`: a closing title card that stays to the end of the reel (`|` splits lines), used for "HAPPY NAVY DAY".
- In-house music `stealth`, `naval-fanfare`; SFX `missile-launch`, `ship-explosion`, `radio-static`, `sea-night`.
- `scripts/review_video.mjs` reads the story summary from `REVIEW_STORY`.

## Added for the Petrov reel (`petrov`, 1983 nuclear false alarm)

- Background `bunker` (Soviet early-warning command bunker; `color: "alarm"` = red siren pulse).
- Objects: `warnscreen` (Oko wall display; green polar map + "OKO · STANDBY", flashes red with `text` from `fireOnWord`, `|` = new line; `variant: "off"` = dark), `console` (operator desk, `variant: "alarm"`), `phone` (rings from `fireOnWord`; `variant: "lifted"`), `satellite` (Oko; lens glints from `fireOnWord`), `sunclouds` (high cloud tops; glints and light beams from `fireOnWord`), `radar` (ground-radar scope with a rotating sweep). Flag variant `ussr`. Newspaper `variant: "header:<TEXT>"` = telegram sheet with a custom header.
- In-house SFX `phone-ring`.
- `scripts/compare_takes.mjs` now takes the takes folder from `TAKES_DIR` and the brief from `TAKES_BRIEF`.

## Added for the seven-reel batch (Christmas Truce, Koepcke, Apollo 13, Hachiko, Shackleton, Eratosthenes, Mansa Musa)

- Storyboards are written in Python (`reels/<id>/storyboard-src.py`) with helpers in `scripts/sb/common.py` (`C`, `R`, `O`, `F`, `L`, `cue`); `save()` checks that the scenes' narration matches `gem/script-plain.txt` word for word and that every `onWord` exists in its scene. Covers for the batch: `scripts/sb/covers.py`.
- `scripts/mkvoice.sh <id> <take> [tempo]`: gemtrim + one uniform atempo → `public/reels/<id>/voice.wav` + `reels/<id>/words.json`.
- `node scripts/sheet.mjs <id> [pos] [--only a,b]`: one quarter-res still per scene tiled to `out/<id>/sheet.jpg` (storyboard QA in ~1 min, no audio or full render).
- New objects in `src/components/Objects2.tsx`: `xmastree` (`variant: lit` or lights on fireOnWord), `notes`, `football`, `gift` (`tin`), `lightning`, `stormclouds`, `seat` (`falling`), `stream` (`night`), `capsule` (Apollo CSM, blast on fireOnWord; `variant: chutes`), `co2filter` (`fixed`), `stationsign`, `pedestal`, `calendar` (`text: "from|to"`, `variant` = header), `endurance` (crushed on fireOnWord, `sinkAfter`), `ice`, `lifeboat` (`storm`), `wave`, `mountains`, `well` (`sun`), `gnomon` (angle `text` from fireOnWord; `noshadow`), `sun`, `diagram` (Eratosthenes Earth cross-section), `pyramids`, `camel` (`plain`), `goldpile`, `chart` (crashes on fireOnWord), `tombs`. Flag variant `de` (Imperial Germany).
- Pawn `animal: "dog"` (pointed ears, curled tail, muzzle; `outfit` = collar colour, `outfit: "none"`/`trim: "none"` for a bronze statue). Prop `orb`. Town background `color: "evening"` (peaceful dusk; `night` is the burning-city version).
- In-house music `silent-night` / `silent-night-reprise` (Gruber 1818, public domain), `wonder`, `desert`, `space`, `tender`, `triumph`; SFX `thunder`, `train-arrive`, `ice-crack`, `coins`, `quindar`, `rain`, `birds`.
