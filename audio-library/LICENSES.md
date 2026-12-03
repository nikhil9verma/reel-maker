# Audio library: sources and licences

Every file the mixer can use is listed here. Add a row for anything you add by hand.

## In-house synthesised (scripts/synth_sfx.py)

All files in `sfx/*.flac` and `music/*.flac` (top level) are generated from code in this repository
(oscillators, filtered noise, Karplus-Strong strings, envelopes). No samples, no third-party material.
**Licence: our own work.** Safe for Instagram, monetisation and Content ID. Regenerate any time with
`npm run sfx`.

| Files | Notes |
|---|---|
| `sfx/whoosh`, `whoosh-fast`, `swoosh-ink`, `riser`, `riser-short` | transitions |
| `sfx/impact-boom`, `thud`, `cannon`, `stamp`, `pop`, `blip`, `ding` | hits and brand beats (`stamp` = history stamp) |
| `sfx/tape-rip`, `scribble` | label and map-route cues |
| `sfx/sword-clash`, `footstep`, `footsteps-march`, `crowd-murmur`, `crowd-cheer`, `water-splash`, `heartbeat`, `tension-drone` | scene sounds (synthetic, stylised) |
| `sfx/boing`, `boing-soft`, `record-scratch`, `comedic-slide` | comedy beats |
| `music/epic-tension` | 96 bpm, Am–F–G–E, taiko + string ostinato, 40 s loop |
| `music/mischief` | 112 bpm pizzicato-style plucks, 34 s loop |
| `music/somber` | 70 bpm pads, 41 s loop |

The synthetic music beds are functional placeholders. For release-quality reels prefer the
ElevenLabs music below once the API key works.

## ElevenLabs generated (scripts/elevenlabs_audio.mjs)

Generated on our own ElevenLabs account from the prompts in `elevenlabs-manifest.json`.
ElevenLabs allows commercial use of generated sound effects and music on paid plans; check the
plan in use before publishing.

| File | Source / prompt | Licence |
|---|---|---|

## Third-party downloads

Pixabay (Pixabay Content License: free for commercial use, no attribution needed, Content ID-safe
tracks are marked on the site) blocks automated downloads from this environment (HTTP 403 from
its CDN), so nothing has been downloaded yet. If you add tracks by hand, put them in
`music/pixabay/` or `sfx/pixabay/` and add a row here with the page URL and author.

| File | Page URL | Author | Licence |
|---|---|---|---|
