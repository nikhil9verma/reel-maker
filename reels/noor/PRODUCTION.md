# Noor Inayat Khan: the fairy-tale writer the Nazis called "highly dangerous" (production notes)

Narration mode: **campfire story**. Cold open on a contrast (fairy tales vs "highly dangerous"), a human detail set up early and paid off (her code name Madeleine came from her own stories), a refusal beat, a betrayal beat, and an ending that calls back to the opening ("She wrote stories about heroes. Then she became one."). 121 words, 59.5 s.

## Voice (no ElevenLabs, per nikhi)

- Gemini 3.1 Flash TTS, voice Algenib, **one continuous take** of the whole script from a director's prompt (`gem/prompt.txt`, `scripts/gemini_take.mjs`). Three takes; Gemini picked take C (emotion 9, naturalness 8.5, smoothness 9; A = 7/6/8, B = 6/6/8).
- Gemini 3.1 ignores pace instructions: every take ran 81–89 s with ~27 s of silence. `scripts/gemtrim.py` shortens pauses by punctuation (sentence 0.36 s, comma 0.2 s, "..." 0.55 s, 0.9 s after "Liberté") by cutting from the middle of each silence, and evens sentence loudness. Then one uniform atempo 1.08 (the approved Gemini default). No stitching, no pitch processing. `make-voice.sh C` rebuilds it.
- Critic on the final reel: 9.5/10, no mispronunciations ("Liberté", "Dachau", "Tipu Sultan" all correct).

## Music and SFX (no ElevenLabs)

All in-house, synthesised from code in `scripts/synth_sfx.py`: new cues `fairytale` (music box over strings), `spy-pulse` (piano ostinato + ticking), `requiem` (slow strings), `fairytale-reprise` (piano, resolves to F major), and new SFX `chain-clank`, `morse`, `plane-drone`, `cell-door`. Lyria (Gemini music) has a free-tier limit of 0, so it can't be used. Mix: −14.1 LUFS, −1.5 dBTP.

## Visuals

New backgrounds `paris` (Haussmann roofs and Eiffel Tower; day, dusk, night with searchlights), `cell` (stone cell, barred window, light shaft; `dark`), `study` (writing room at night). New objects `radio` (suitcase transmitter with signal arcs), `storybook` (glowing book, text on the right page), `chains`, `desk`, `doves`, `wire`.

Expressions per scene: hook tender → happy · hook2 grief → exhausted → determined · intro tender → hopeful → tender · war shocked → determined · gentle hopeful → sad → determined (trainer skeptical → smug) · land scared → determined · codename hopeful → tender · crush scared → terrified · refuse scared → sad → determined · link determined → hopeful · betrayed hopeful → scared → terrified · prison grief → pain with tears · nothing pain → determined (Gestapo angry → shocked) · Dachau grief → determined · last tender → hopeful with tears · end tender → relieved (ghost halo).

## Review

Round 1: prison face read as a smile, codename face read as angry, and the intro was too cheerful. All fixed. The stamp covered the plane and a face, so I moved both. I also made the Eiffel Tower readable and the chains visible.
Round 2: Dachau face read as neutral, so it's now grief → determined. Noor now turns terrified as the Gestapo arrive, and the chains are louder.
Round 3: no expression mismatches named. The remaining notes were minor, and some need a re-timed voice take, which I didn't do.
Note: the free-tier review model falls back to flash-lite when busy, and its 1–10 scores are inconsistent (5–7 on every axis with vague notes). Its specific notes were acted on.

## Fact check

Sources: London Gazette George Cross citation (via CWGC), English Heritage blue plaque biography, Wikipedia (Basu 2006; Foot). Fairy tales: *Twenty Jataka Tales* (1939). Tipu Sultan was her great-great-grandfather. Trainers worried about her "gentle manner". First woman wireless operator flown into France on 16/17 June 1943. Codename Madeleine, from one of her own stories. The Prosper network was rounded up from 24 June. She refused to come home and was the only radio operator left in Paris. She was betrayed (possibly by Renée Garry) around 13 October 1943, close to her planned return. At Pforzheim she was held as "highly dangerous", shackled, for about 10 months (Nov 1943 – Sep 1944), was beaten, and revealed nothing, not even her real name. Dachau, 13 September 1944. Her last word was reported as "Liberté".
