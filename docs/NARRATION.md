# Narration and sound dynamics

How to set the voice, pauses, music and SFX per scene. The numbers come from measuring the reference reels nikhi sent, with `scripts/analyze_reference.py`. The full findings are in the project's `editing-style.md` section 13 and `reference-analysis/`.

## Pick one mode per reel

| | Campfire story | Documentary trailer |
|---|---|---|
| Use for | rescues, survival, human drama, multi-part series | science, cause and effect, "hidden villain" stories |
| Base `delivery` | `normal`, switching per beat (table below) | `trailer` on most scenes |
| Phrases | 1–1.5 s, 3–6 words, commas everywhere | one sentence per breath |
| Pauses | 0.3 s, up to 0.8 s before a big moment | about 0.15 s. One slow "The result?" beat with `[beat]` |
| Drama from | pauses, lower and quieter voice on weighty beats | pitch swings and a 5–6 dB loudness swing |
| Music | one continuous tense bed per act, about 14 dB under the voice | one dark bed with a slow pulse, about 18 dB under |
| SFX | one loud story hit every 15–20 s, in the pause before the key line | almost none |
| Text | phrase captions with one highlighted keyword | 1–3-word headline card per sentence, red keyword, two-stage reveal |

## Delivery per beat (campfire mode)

| Beat | `delivery` | What it does | Write it like |
|---|---|---|---|
| setup, quick facts | `light` / `normal` | speed 1.04–1.08 | short declaratives |
| stakes rising | `tense` | gaps ×1.2, more style | add commas, 3–6-word phrases |
| race against time | `action` | speed 1.08, gaps ×0.7, +1 dB | run-on, "and… and…" |
| the fall, a death, the turning point | `weighty` | speed 0.95, steadier and lower, gaps ×1.5, −2 dB | short phrases, a repetition build |
| reveal after a beat | `punchline` | gaps ×1.4, −1 dB | `[beat]` before it, last word lands |

Rules:
- No natural pause is longer than 0.8 s (`--max-pause`). `[beat]` defaults to 0.55 s. Keep any `[pause N]` at 0.8 or less.
- Most scenes are `normal`, `tense` or `action`. Use only 2–4 `weighty` moments per reel.
- Give a stakes question ("How do you get him out?") its own line.
- Use a "but" twist every 15–25 s, and one small human detail per reel.

## Music and SFX in `score` / `sfx`
- Use one `score` cue per act (setup, crisis, race, resolution), changing on act turns, not on every scene. The default `gainDb` of −15 with ducking leaves the bed audible in the pauses. Check it with the analyzer: the "bed sits N dB under the voice" line should read 12–18.
- Use at most one hard music drop per reel, for the single biggest reveal, and keep it to 0.8 s or less.
- Put story SFX on concrete events, about 2–4 dB under the voice, not on every cut.

## QA
Run `python3 scripts/analyze_reference.py public/reels/<id>/final.mp4` (or any render) and compare its summary to the targets above: pace 150–165 wpm overall (campfire) or about 190 (trailer), max pause 0.8 s or less, bed 12–18 dB under the voice, and a picture change every 2.5–5.5 s.
