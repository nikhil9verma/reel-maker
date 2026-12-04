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
| `sfx/elevenlabs/sword-clash-real.mp3` | ElevenLabs Sound Effects API, prompt: "two steel swords clash once, sharp metallic ring" | Generated 2026-12-03 on our ElevenLabs account (free plan). Free-plan output: non-commercial, attribution to ElevenLabs required; regenerate after upgrading for full commercial rights | 
| `sfx/elevenlabs/crowd-gasp.mp3` | ElevenLabs Sound Effects API, prompt: "a crowd of people gasping in shock at the same time" | Generated 2026-12-03 on our ElevenLabs account (free plan). Free-plan output: non-commercial, attribution to ElevenLabs required; regenerate after upgrading for full commercial rights | 
| `sfx/elevenlabs/war-horn.mp3` | ElevenLabs Sound Effects API, prompt: "deep ancient war horn blast, single long note" | Generated 2026-12-03 on our ElevenLabs account (free plan). Free-plan output: non-commercial, attribution to ElevenLabs required; regenerate after upgrading for full commercial rights | 
| `sfx/elevenlabs/arrows-volley.mp3` | ElevenLabs Sound Effects API, prompt: "volley of many arrows whistling through the air then thudding into wood" | Generated 2026-12-03 on our ElevenLabs account (free plan). Free-plan output: non-commercial, attribution to ElevenLabs required; regenerate after upgrading for full commercial rights | 
| `sfx/elevenlabs/cartoon-gulp.mp3` | ElevenLabs Sound Effects API, prompt: "cartoon nervous gulp sound" | Generated 2026-12-03 on our ElevenLabs account (free plan). Free-plan output: non-commercial, attribution to ElevenLabs required; regenerate after upgrading for full commercial rights | 
| `sfx/elevenlabs/dramatic-hit.mp3` | ElevenLabs Sound Effects API, prompt: "cinematic trailer braam hit, deep and dramatic" | Generated 2026-12-03 on our ElevenLabs account (free plan). Free-plan output: non-commercial, attribution to ElevenLabs required; regenerate after upgrading for full commercial rights | 
| `sfx/elevenlabs/musket-shot.mp3` | ElevenLabs Sound Effects API, prompt: "single old black powder musket gunshot outdoors, short echo" | Generated 2026-12-03 on our ElevenLabs account (free plan). Free-plan output: non-commercial, attribution to ElevenLabs required; regenerate after upgrading for full commercial rights | 
| `sfx/elevenlabs/pig-oink.mp3` | ElevenLabs Sound Effects API, prompt: "a happy farm pig oinking and snorting twice, close up" | Generated 2026-12-03 on our ElevenLabs account (free plan). Free-plan output: non-commercial, attribution to ElevenLabs required; regenerate after upgrading for full commercial rights | 
| `sfx/elevenlabs/steam-whistle.mp3` | ElevenLabs Sound Effects API, prompt: "old 19th century steamship whistle blast, single long tone, harbour" | Generated 2026-12-03 on our ElevenLabs account (free plan). Free-plan output: non-commercial, attribution to ElevenLabs required; regenerate after upgrading for full commercial rights | 
| `sfx/elevenlabs/glass-clink.mp3` | ElevenLabs Sound Effects API, prompt: "two glasses clinking together in a cheers toast, light chatter" | Generated 2026-12-03 on our ElevenLabs account (free plan). Free-plan output: non-commercial, attribution to ElevenLabs required; regenerate after upgrading for full commercial rights | 
| `sfx/elevenlabs/seagulls-waves.mp3` | ElevenLabs Sound Effects API, prompt: "calm sea waves lapping on a pebble beach with a few seagulls, ambience" | Generated 2026-12-03 on our ElevenLabs account (free plan). Free-plan output: non-commercial, attribution to ElevenLabs required; regenerate after upgrading for full commercial rights | 
| `music/elevenlabs/score-story-intro.mp3` | ElevenLabs Sound Effects API, prompt: "cinematic documentary storytelling underscore, curious plucked strings and soft clarinet over warm low strings, 19th century frontier folk feel, gently intriguing, steady tempo, no vocals, no drums" | Generated 2026-12-03 on our ElevenLabs account (free plan). Free-plan output: non-commercial, attribution to ElevenLabs required; regenerate after upgrading for full commercial rights | 
| `music/elevenlabs/score-escalation.mp3` | ElevenLabs Sound Effects API, prompt: "cinematic military march underscore building tension, steady snare drum pattern, low strings ostinato, french horn swells, rising stakes, documentary film score, no vocals" | Generated 2026-12-03 on our ElevenLabs account (free plan). Free-plan output: non-commercial, attribution to ElevenLabs required; regenerate after upgrading for full commercial rights | 
| `music/elevenlabs/score-war-looms.mp3` | ElevenLabs Sound Effects API, prompt: "intense epic war drums and pounding timpani, dark low brass, tense string tremolo, cinematic standoff before battle, building to a peak, no vocals" | Generated 2026-12-03 on our ElevenLabs account (free plan). Free-plan output: non-commercial, attribution to ElevenLabs required; regenerate after upgrading for full commercial rights | 
| `music/elevenlabs/score-resolution.mp3` | ElevenLabs Sound Effects API, prompt: "warm hopeful orchestral strings and gentle piano, relief after tension, calm and slightly whimsical, documentary film ending, no vocals, no drums" | Generated 2026-12-03 on our ElevenLabs account (free plan). Free-plan output: non-commercial, attribution to ElevenLabs required; regenerate after upgrading for full commercial rights | 
| `sfx/elevenlabs/snare-roll.mp3` | ElevenLabs Sound Effects API, prompt: "military snare drum roll crescendo ending in one hard hit" | Generated 2026-12-03 on our ElevenLabs account (free plan). Free-plan output: non-commercial, attribution to ElevenLabs required; regenerate after upgrading for full commercial rights | 
| `sfx/elevenlabs/bugle-call.mp3` | ElevenLabs Sound Effects API, prompt: "old army bugle call, short rallying call to arms, outdoor" | Generated 2026-12-03 on our ElevenLabs account (free plan). Free-plan output: non-commercial, attribution to ElevenLabs required; regenerate after upgrading for full commercial rights | 
| `sfx/elevenlabs/timpani-crescendo.mp3` | ElevenLabs Sound Effects API, prompt: "orchestral timpani roll crescendo with cymbal swell ending in a huge hit" | Generated 2026-12-03 on our ElevenLabs account (free plan). Free-plan output: non-commercial, attribution to ElevenLabs required; regenerate after upgrading for full commercial rights | 
| `sfx/elevenlabs/sad-trombone.mp3` | ElevenLabs Sound Effects API, prompt: "comedic sad trombone wah wah wah waaah" | Generated 2026-12-03 on our ElevenLabs account (free plan). Free-plan output: non-commercial, attribution to ElevenLabs required; regenerate after upgrading for full commercial rights | 
| `sfx/elevenlabs/soldiers-shout.mp3` | ElevenLabs Sound Effects API, prompt: "group of soldiers shouting a short battle cry hooah together, outdoors" | Generated 2026-12-03 on our ElevenLabs account (free plan). Free-plan output: non-commercial, attribution to ElevenLabs required; regenerate after upgrading for full commercial rights | 
| `music/elevenlabs/score-thumba-church.mp3` | ElevenLabs Sound Effects API, prompt: "warm reverent underscore, soft harmonium chords and gentle strings, quiet church in an Indian village, hopeful and emotional, slow, no vocals, no drums" | Generated 2026-12-03 on our ElevenLabs account (free plan). Free-plan output: non-commercial, attribution to ElevenLabs required; regenerate after upgrading for full commercial rights | 
| `music/elevenlabs/score-thumba-mystery.mp3` | ElevenLabs Sound Effects API, prompt: "cinematic documentary underscore, soft tense pulse, low cello drone, gentle plucked santoor and tabla ticks, curious and mysterious, Indian coastal night, steady tempo, no vocals" | Generated 2026-12-03 on our ElevenLabs account (free plan). Free-plan output: non-commercial, attribution to ElevenLabs required; regenerate after upgrading for full commercial rights | 
| `music/elevenlabs/score-thumba-countdown.mp3` | ElevenLabs Sound Effects API, prompt: "tense countdown underscore, ticking clock, deep heartbeat drum pulse, rising string tremolo building to a peak, cinematic rocket launch suspense, no vocals" | Generated 2026-12-03 on our ElevenLabs account (free plan). Free-plan output: non-commercial, attribution to ElevenLabs required; regenerate after upgrading for full commercial rights | 
| `music/elevenlabs/score-thumba-triumph.mp3` | ElevenLabs Sound Effects API, prompt: "triumphant cinematic orchestral swell with Indian bansuri flute melody, big drums and brass, soaring and proud, space achievement, no vocals" | Generated 2026-12-03 on our ElevenLabs account (free plan). Free-plan output: non-commercial, attribution to ElevenLabs required; regenerate after upgrading for full commercial rights | 
| `sfx/elevenlabs/bicycle-bell.mp3` | ElevenLabs Sound Effects API, prompt: "old bicycle bell ring twice, ding ding" | Generated 2026-12-03 on our ElevenLabs account (free plan). Free-plan output: non-commercial, attribution to ElevenLabs required; regenerate after upgrading for full commercial rights | 
| `sfx/elevenlabs/church-bell.mp3` | ElevenLabs Sound Effects API, prompt: "single deep church bell toll ringing out, village church" | Generated 2026-12-03 on our ElevenLabs account (free plan). Free-plan output: non-commercial, attribution to ElevenLabs required; regenerate after upgrading for full commercial rights | 
| `sfx/elevenlabs/rocket-launch.mp3` | ElevenLabs Sound Effects API, prompt: "small rocket ignition and launch roar, whoosh rising into the sky and fading, cinematic" | Generated 2026-12-03 on our ElevenLabs account (free plan). Free-plan output: non-commercial, attribution to ElevenLabs required; regenerate after upgrading for full commercial rights | 
| `sfx/elevenlabs/countdown-beep.mp3` | ElevenLabs Sound Effects API, prompt: "single electronic mission control beep" | Generated 2026-12-03 on our ElevenLabs account (free plan). Free-plan output: non-commercial, attribution to ElevenLabs required; regenerate after upgrading for full commercial rights | 
| `sfx/elevenlabs/newspaper-slap.mp3` | ElevenLabs Sound Effects API, prompt: "newspaper slapped down hard on a table, paper rustle" | Generated 2026-12-03 on our ElevenLabs account (free plan). Free-plan output: non-commercial, attribution to ElevenLabs required; regenerate after upgrading for full commercial rights | 
| `sfx/elevenlabs/mission-control-cheer.mp3` | ElevenLabs Sound Effects API, prompt: "room full of scientists erupting in cheers and applause, celebration" | Generated 2026-12-03 on our ElevenLabs account (free plan). Free-plan output: non-commercial, attribution to ElevenLabs required; regenerate after upgrading for full commercial rights | 
| `sfx/elevenlabs/crowd-laugh.mp3` | ElevenLabs Sound Effects API, prompt: "small crowd laughing heartily" | Generated 2026-12-03 on our ElevenLabs account (free plan). Free-plan output: non-commercial, attribution to ElevenLabs required; regenerate after upgrading for full commercial rights | 
| `music/elevenlabs/score-thumba-*.flac` | Edits of the matching ElevenLabs `.mp3` cues above: silent tails trimmed, three copies crossfaded into a seamless loop, loudness-normalised to -14 LUFS | Same terms as the source cues (ElevenLabs free plan: non-commercial, attribution required) |
- sonar-ping, depth-charge, klaxon, hull-creak: synthesised in-house by scripts/synth_sfx.py (2026-12-04, own work, no licence needed).
