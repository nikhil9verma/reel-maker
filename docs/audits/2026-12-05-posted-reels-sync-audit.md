# Posted reels: script / audio / screen mismatch audit (5 Dec 2026)

Checked with `scripts/qa_sync.mjs` against each reel's storyboard, its timed transcript (words.json) and a fresh speech-to-text pass of the posted narration (Parakeet; the Mansa Musa catch was confirmed with a second recogniser, Whisper small.en). Nothing was re-rendered or re-posted.

## The worst ones (what a viewer hears is different from what they see)

| Reel | When | Audio says | Screen shows |
|---|---|---|---|
| **Mansa Musa** | 0.1 s, very first word | "twelve twenty-four" (both recognisers hear 1224) | 1324 in the script, labels and chart. The voice is 100 years off. |
| **Koepcke** | fall, ~6 s | "two miles" | stamp "3 KM" |
| **Eratosthenes** | measure, ~34 s | "about seven degrees" | label "7.2° × 50 = 360°"; the stick and diagram show "7°" / "7.2°" from ~21 s, before the angle is said |
| **Eratosthenes** | real, ~53 s | "Forty thousand" | punch "40,075 KM" |
| **Christmas Truce** | war | "four more years" | stamp "1918" |
| **Mansa Musa** | atlas | "Fifty years later" | label "CATALAN ATLAS · 1375" |
| **Shackleton** | tries | "four tries" | stamp sub-line "August 1916" |
| **Mansa Musa** | years | "For years" | stamp "~12 YEARS" |

## Dates and numbers on screen that the narration never says

- **Koepcke:** "24 DECEMBER 1971" (audio: "December 1971"); "LANSA FLIGHT 508 · PERU"; day calendar counting 1→8 while the audio says "day after day".
- **Apollo 13:** wall calendar "APR 14" in all three Mission Control scenes (never said); splashdown label "17 APRIL 1970" while the audio says "Days later"; "OXYGEN TANK 2".
- **Hachiko:** "21 MAY 1925", grave "1871–1925", newspaper "1932", "APRIL 1934" (statue), "8 MARCH 1935"; the 1925→1935 calendar runs while the audio says neither year.
- **Shackleton:** map marker "22 WAIT", "36 HOURS", "August 1916".
- **Eratosthenes:** "21 JUNE" (audio never says the date).
- **Christmas Truce:** "24 DECEMBER 1914" (audio says only 1914).
- **Petrov:** "26 SEPTEMBER 1983" pops at 0.1 s but September 1983 is said at ~11 s; "1 SEPT 1983", "FLIGHT KAL 007", newspaper "269 DEAD", warning screen "×2".
- **Navy Day:** "4 DEC 1971 · 10:45 PM" shows at 1.2 s, but 10:45 is said at 28 s and 4 December at 53 s; "3 December" stamp at 8.5 s is said at 18 s.
- (Not in the nine, found while fixing components: **Arkhipov** newspaper header said "NEWS · 2002" from a component default while the audio says "forty years later". The default is now removed.)

## Lines that name something the scene does not show

- **Koepcke:** "A plane over the Amazon" shows no jungle; "Day after day. Through rain" has no rain.
- **Apollo 13:** "An oxygen tank has exploded" shows no explosion, only the capsule in space.
- **Hachiko:** "the station" scenes (workers, years) have no station.
- **Shackleton:** "stranded" says ship and radio, neither shown.
- **Mansa Musa:** "borrow" scene says gold, none shown; "a city" over a plain parchment.
- **Christmas Truce:** opening says Christmas, no tree or lights; "no fires" scene shows nothing.
- **Petrov:** "shot down a passenger jet" shows a newspaper but no plane; "missiles" map has no missiles; "rockets" over clouds.
- **Navy Day:** "Enemy aircraft" (twice) and "plane" with no plane; "fires" with no fire; the Navy Day scene says night on a daylight sea.
- **Eratosthenes:** "satellites" in the last line, none shown; Syene "town" is a plain map.

## Sparse scenes (one element on a plain background)

Apollo 13: 7 scenes (hook, bang, houston, tank, over, mission, poison). Eratosthenes: 4 (round, distance, answer, real). Petrov: 3 (edge, wrong, clouds). Koepcke: 2 (ninety-two, one). Shackleton, Mansa Musa, Christmas Truce: 1 each.

## Counts (FAIL = date/number/month mismatch or audio misread)

| Reel | FAIL | WARN |
|---|---|---|
| Koepcke | 5 | 7 |
| Apollo 13 | 10 | 13 |
| Hachiko | 9 | 6 |
| Shackleton | 5 | 8 |
| Eratosthenes | 10 | 7 |
| Mansa Musa | 6 (1 audio) | 7 |
| Christmas Truce | 3 | 6 |
| Petrov | 10 | 13 |
| Navy Day | 6 | 14 |

Reproduce: `npm run qa -- <id>` (asr.json for each of the nine is committed in `reels/<id>/`).
