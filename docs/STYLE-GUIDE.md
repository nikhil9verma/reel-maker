# Animation style guide: anime.history.reels

The complete visual reference for every reel: art style, line work, colors, characters, faces, backgrounds, maps, text, camera, transitions, effects and scene composition.

> Mirror of `style-guide.md` in the project files (the master copy). Update both together.

**Sources.** The six Stickman History Hub videos in this project (Salamis, Gallipoli, Gaugamela, Leningrad, Iran, Constantinople) and the vertical hit reels nikhi uploaded (the Hindi "Prince" borewell series, the ₹10 vulture-medicine reel, the baseball/football reel and others). Measured on 2026-12-03 from 458 frames of the long videos (one every 8 s), about 140 frames of the reels (one every 6 s), 5-fps motion strips, and full-resolution stills. Every hex value marked *measured* is the median of real pixels, not a guess.

**Companion files.** `editing-style.md` (project files) covers pacing, narration and sound in depth; `reel-production-system.md` (project files) is the brief. In the repo, `docs/BRAND.md` and `src/brand/theme.ts` hold the same brand tokens as code. If this guide and the code disagree, fix one of them so they match.

---

## 0. The one rule: learn the grammar, keep our own face

The brief says: *"Create an original and recognizable 2D cartoon animation identity. Do not directly copy the distinctive character designs or visual identity of existing animation creators."*

So this guide has two layers in every section:
- **Reference (measured):** what the videos do and why it works.
- **Our style (use this):** how we do the same job in our own look, "Ink & Parchment Pawns".

What we take freely: storytelling grammar, flat-color cartoon technique, warm desert/sea palettes (colors aren't anyone's property), faction color-coding, crowd duplication, label + kicker idea, maps with arrows, camera grammar.

What we never copy: the round white bean head with dot eyes on a stick body, the yellow chip label in the top right, the cream serif subtitle pill, the white explainer page with a plain stick pointer, the bug-eyed painted Leningrad caricatures, any of their frames, logo or channel name.

---

## 1. Format and standing rules

| Item | Rule |
|---|---|
| Canvas | 1080 × 1920, 9:16, 30 fps, H.264 high quality |
| Length | **30–60 s** (nikhi's rule). If a story needs more, propose 2–3 parts and ask first. About 120–125 words of narration. |
| Watermark | **"anime.history.reels"** on every video: top-left inside the safe area (x 60, y 232), about 30 px, white at 60% opacity with a soft ink shadow. On by default in the pipeline. |
| Instagram UI zones | Keep faces and essential text out of the top 220 px, bottom 380 px and right 150 px. Safe box: x 60–930, y 220–1540. |
| Cover crops | The cover must still read in the 4:5 center crop (1080×1350, y 285–1635) and the 1:1 grid crop (y 420–1500). |
| Visual change | A new picture, punch-in, label or element every 2.5–5 s, on a phrase start. 1–2 s only in action runs and repetition builds. |
| Narration modes | Campfire story or documentary trailer (editing-style.md section 13). The mode sets the caption system (section 8 below). |

---

## 2. Art style

### 2.1 Reference families (measured)

| Family | Videos | Look | Mean saturation / brightness (measured) |
|---|---|---|---|
| A. Flat cartoon | Salamis, Gallipoli, Gaugamela, Iran | Flat fills, closed black outlines, almost no gradients, simple props, lots of empty sky | sat 29–37%, value 68–75%, 10–13% of pixels near-white |
| B. Illustrated storybook | Constantinople | Dense, textured, warm sepia scenes with chibi crowds, alternating with black-on-white diagram pages | sat 28%, value 67%, 15% near-white (the diagram pages) |
| C. Gritty painted | Leningrad | Painterly, desaturated blue-grey snow, heavy black shadows, one warm lantern per frame | **sat 17%, value 42%, 17% near-black** |
| Hit reel 1 (Prince) | vertical | Flat vector, no outlines on the set, soft rounded shapes, dark navy night scenes, CRT/TV frame motif | sat 42%, value 53% |
| Hit reel 2 (vultures) | vertical | Flat poster illustration, sunset gradients, halftone-free, big sun disc in nearly every frame | sat 40%, value 71% |
| Hit reel 3 (baseball) | vertical | Pencil-and-wash storybook, muted, dark bottom gradient behind subtitles | sat 28%, value 39%, 22% near-black |

What all the successful ones share: **flat or near-flat color, a limited palette per scene, one clear subject, and big empty areas** that give text and characters room. Family A is the most readable on a phone. The reels prove that a cleaner vector look with no character outlines also works vertically.

### 2.2 Our style

- **2D flat vector cartoon**, drawn by code (Remotion/SVG), so every character is identical across shots and reels.
- **Ink-navy outlines** `#1E2340`, never pure black (the references use `#000000`–`#170F11`).
- **Flat fills with one shadow tone** on the far side of each shape (about 22% ink: `rgba(30,35,64,0.22)`). No gradients on characters. Backgrounds may use a two-stop sky gradient.
- **Paper grain and a soft vignette** on every frame (the "parchment" in Ink & Parchment).
- **Saturation target:** 30–40% average for day scenes, 15–25% for grim scenes. Keep accents (stamp red, keyword orange) as the only fully saturated pixels in the frame so the eye goes to them.

---

## 3. Line work

### 3.1 Reference (measured at 1080 px frame height)

| Shot | Outline width | Color |
|---|---|---|
| Close-up (Gaugamela angry Darius, head ≈ 470 px tall) | **21 px** (≈ 4.5% of head height) | `#010101` pure black |
| Medium shot (Salamis Themistocles) | 7–9 px | `#170F11` near-black |
| Wide/crowd (Gallipoli platform) | 3–4 px | dark brown-black |
| Background lines (horizon, dunes, hills) | 2–4 px, often brown `#7B6042` rather than black | |
| Facial features (eyebrows) | thin, and often **tinted** (`#564438` brown on Salamis) | |

So line width scales with the object's size on screen: roughly **4–5% of head height**. Backgrounds use thinner, colored lines so characters pop forward.

### 3.2 Our rule

| Element | Width at 1080×1920 | Color |
|---|---|---|
| Character outline, full body (pawn ≈ 300–450 px tall) | 5 px (pipeline `OUT = 5`), scales with character size | ink `#1E2340` |
| Character outline, close-up (pawn > 900 px tall) | 12–16 px | ink |
| Props held by characters | same as the character | ink |
| Background objects (buildings, ships, rocks) | 3–4 px | ink-soft `#3A4166` |
| Far background (hills, horizon, clouds) | 2 px or none | a darker shade of the fill, not ink |
| Map coastlines | 3 px, slightly wobbly ("ink-wash") | ink |

Lines are **closed, rounded caps and joins**, no sketchy double lines.

---

## 4. Color

### 4.1 Reference palettes (measured, k-means over all frames, share of pixels)

**Salamis (sea war, warm day):** sand `#DBBF8F` 16.5%, dark sand `#CAA373` 11.4%, **Aegean blue `#4A8CB5` 10.7%**, white `#FDFEFD` 9.9%, rock brown `#9C7D57`, dark rock `#7B6042`, dusty teal `#6D9294`, Persian mustard sail `#CE8F3D`, gold `#EFBC3F`, royal purple `#60306E`, Spartan red `#9F342B`.
Spot samples: sky top `#F4D596` fading to `#F9E5B1` at the horizon, calm sea `#6E8D9B`, beach `#DBAF70`, toga teal `#567E81`, bronze helmet `#AA8246`.

**Gaugamela (desert battle):** white `#FEFEFE` 13%, desert sand `#E9D08F`, `#CAB280`, `#E7DDBA`, **outline black `#151823` 5.7%**, gold `#E9C567`/`#E7C234`, pale sky `#A6D7E0`/`#C6E7EE`, Macedonian blue `#465C95`, leather `#995E32`.
Spot samples: sand plain `#F4CD65`, distant dune `#EBC769`, pale green-white sky `#E7F0D5`, crown `#EAC10E`, Darius purple `#7F328F`, open-mouth tongue `#E0777A`.

**Gallipoli (WWI):** white `#FBFBFA` 13%, khaki-brown `#6B533A`, `#89613E`, `#543F2E`, parchment `#F1E6D2`, `#E8D0AC`, sand `#D6B074`, olive drab `#776F57`, pale sky `#C6E4F3`, sea `#4B8BB4`.
Spot samples: Brodie helmet / tunic `#866940`, Ottoman tunic green `#646B52`, rust helmet `#B55D26`, wooden platform `#B98859`, **skin `#F6DFCB`** (Gallipoli uses peach faces, not white).

**Iran (empire overview):** white 13%, sand `#DFC485`, `#EEE1B3`, `#BC9C63`, brick `#9C6543`, stone greys `#959485`/`#ADAA9F`, sky `#A0DBEC`/`#5BC8EE`, deep red `#9A151F`, gold `#E2B640`.
Spot samples: royal purple `#76348F`, gold fur trim `#E9B731`, map land `#DECDA3`, map border red `#AD0E0E`.

**Constantinople (storybook):** white 15.5% (diagram pages), sepia browns `#836248`, `#684D3B`, `#AC8B68`, `#4B3830`, warm sand `#D8B588`, parchment `#EDE3CE`, stone grey `#B2B3AA`, Byzantine crimson `#862F2E`.

**Leningrad (siege, winter):** a 13-step grey-blue ramp from `#0D0D0C` to `#DBE4E9` (blacks `#1C1C1A`/`#2A2A27`, steel `#42484A`/`#535A5C`/`#656E73`, snow `#9EAAB2`/`#B1BDC5`/`#C5D0D7`), olive-brown uniforms `#554536`/`#72614F`, and only 0.4% warm highlight `#E9D5A6` (lanterns, fires).

**Prince reel (vertical, night and soil):** night bg `#0F1015`/`#151822`, navy sky `#222C51`, soil layers `#CFAF79` / `#B18055` / `#875D3B` / `#C6A268`, shaft `#1E1916`, sunset `#E29366`/`#F0C46C`, Prince's shirt `#E0564C`, CRT-green face `#B8CEBE`, LIVE red `#E02F2F`, keyword gold `#E9B145`.

**Vultures reel (vertical poster):** cream `#EFE3C8` 17%, deep browns `#4A3725`/`#341C17`, sunset orange `#F0B361`, coral `#DE8057`, brick `#CA5E47`, blood red `#A1392F`, olive `#C1B272`.

**Lessons from the numbers**
1. **10–15% of the frame is near-white or empty sky** in every readable reference. Leave air.
2. **Each film has one dominant temperature**: warm sand (A), sepia (B), cold grey-blue (C). Mood is set by the whole palette, not by one prop.
3. **Accent colors are under 2% of pixels** (purple king 0.7%, red 0.4%, gold 1.5%). Small doses are what make them pop.
4. **Faction colors are fixed per film** and readable from across the battlefield.

### 4.2 Our brand palette (use these)

| Token | Hex | Use |
|---|---|---|
| ink | `#1E2340` | outlines, caption stroke, text on light |
| ink soft | `#3A4166` | background lines, kicker text |
| parchment | `#F4E7C8` | labels, map land, cards |
| parchment dark | `#E2CFA1` | map shading, card edges |
| paper | `#FBF6EA` | sheets, explainer backgrounds |
| stamp red | `#D7372B` | history stamp, map routes, tape edge, danger |
| accent | `#FF5B3A` | caption keywords, punch words |
| accent alt | `#2EC4B6` | second keyword color (good news, success) |
| gold | `#F2B33D` | crowns, trims, sunlight |
| white | `#FFFFFF` | caption fill, watermark |

### 4.3 Scene palettes (use per location; built from the measured references, tuned to our ink outline)

| Scene | Sky (top → horizon) | Ground / main | Accents | Mood |
|---|---|---|---|---|
| Desert day | `#BFE3F0` → `#E7F0D5` | sand `#E9C98B`, far dune `#EBC769`, shadow `#CAA373` | gold `#F2B33D` | bright, open |
| Mediterranean coast | `#F4D596` → `#F9E5B1` | beach `#DBAF70`, rock `#9C7B5B` / `#7B6042` | sea `#2F7FA6`, deep sea `#1F5C7E`, calm sea `#6E8D9B` | warm, classical |
| Sunset / time passing | `#F7D8A8` → `#F0B361` | silhouettes `#4A3725` | big sun `#FBE7A1` | reflective |
| Night | `#1B2245` → `#222C51` | `#151822` | moon `#F4E7C8`, fire `#F0B361` | tense, quiet |
| WWI / khaki | `#C6E4F3` → `#F1E6D2` | mud `#6B533A`, sandbags `#D6B074` | rust `#B55D26`, olive `#776F57` | gritty but readable |
| Winter siege | `#C5D0D7` → `#9EAAB2` | snow `#DBE4E9`, steel `#535A5C` | one warm lantern `#E9D5A6` | cold, hopeless |
| Palace / interior | wall `#E8D0AC` | floor `#B98859` | royal purple `#7B45C2`, crimson `#C8323A` | power |
| Underground / soil | none | layers `#CFAF79` / `#B18055` / `#875D3B` | shaft `#1E1916` | claustrophobic |
| Explainer card | paper `#FBF6EA` | ink diagrams | stamp red only | clarity, pattern interrupt |

### 4.4 Faction colors (fixed for a whole story; from `theme.ts`)

| Set | Main | Dark | Trim | Typical use |
|---|---|---|---|---|
| blue | `#3D6FD8` | `#2A4FA3` | `#F2B33D` | Greeks/Macedonians, "our" side |
| crimson | `#C8323A` | `#8F1F27` | `#F4E7C8` | Spartans, Romans, British redcoats, Byzantines |
| gold | `#E7A93A` | `#B67C1C` | `#6B2FA0` | Persians, Ottomans (reference used mustard `#CE8F3D` sails) |
| purple | `#7B45C2` | `#55288F` | `#F2B33D` | kings and emperors (reference: `#7F328F`) |
| green | `#3E9C5A` | `#2A6E3E` | `#F4E7C8` | Ottomans, Islamic caliphates, rebels |
| khaki | `#A89260` | `#7A6840` | `#4A3B22` | WWI/WWII armies (reference: `#866940`) |
| grey | `#8A93A6` | `#5E667A` | `#E8EBF2` | Germans, neutral officials |
| white | `#F1EEE6` | `#C9C3B4` | `#3D6FD8` | clergy, civilians, surrender |

Rules: two sides must differ in **hue and value** (blue vs gold, never blue vs purple). The leader wears the faction color plus a unique trim (crown, cape) so they stand out from their own army.

### 4.5 Color script per act

From the vultures reel: the color tells the act. Plan it in the storyboard.
- Hook: highest contrast frame of the reel (warm sun, red stamp, or a dark frame with one bright subject).
- Setup: the location's normal palette.
- Rising stakes: shift cooler or darker (sky one step darker, lower saturation).
- Climax: the hottest palette (sunset orange, fire, red accents).
- Resolution / moral: back to warm parchment, or a single calm color.

---

## 5. Characters

### 5.1 Reference design (measured)

- **Head:** a perfect white circle (`#FFFFFF`) about 45% of the frame height in close-ups. Peach `#F6DFCB` in Gallipoli.
- **Eyes:** two solid black dots, about 3.5% of head width, no whites, no irises. Emotion comes from **eyebrows** (short angled strokes) and the **mouth**.
- **Mouth:** a short line, a smug curve, or a big black open shape with a pink tongue `#E0777A` for shouting.
- **Body:** a simple trapezoid tunic with stick arms and legs (Gaugamela, Iran) or a full cartoon body (Gallipoli, Salamis). Hands are stick ends or a small black mitten with a pointing finger.
- **Proportions:** head about 1/3 of total height; costume carries identity (crown, lion-pelt helmet, turban, Brodie helmet, fez).
- **Caricature for famous people:** one exaggerated trait (Darius's beard, Churchill's cigar, Atatürk drawn realistically as a hero portrait).
- **Leningrad:** big round staring eyes with tiny pupils, heavy wrinkles: the "horror of starvation" look.
- **Prince reel:** a plain white circle head with simple open-eye lines, no outline on the body; the child wears one saturated color (`#E0564C`) so he can be found in a tiny shaft.

**Why it works:** a face you can read at thumbnail size, and identity carried by one big shape (headgear) plus one color (faction).

### 5.2 Our characters: the "pawns" (use this)

![King sheet](character-sheet-king.png)

- **Silhouette:** one egg-shaped piece like a chess pawn. Head and body are the same shape. **No separate round head, no stick limbs.**
- **Proportions** (local box 200 × 300, feet at the bottom center): face in the top third, costume painted on the lower half with a belt and a trim "V", noodle arms with round mitten hands, short stubby legs, a soft ground shadow. `height` and `girth` scale per character (kings 1.12/1.12, children about 0.75/0.9, giants 1.3).
- **Skin tones:** `#F6D2B4`, `#E8B48F`, `#C98F64`, `#9C6A45`, `#6E4A30`. Choose historically appropriate tones.
- **Face:** big oval eyes with white sclera, a colored iris and visible upper eyelids; thick brows that carry most of the emotion; a small curl nose; mouth shapes per expression.
- **Identity kit (pick 2–3 per character):** headgear (crown, helmet, turban, fez, bicorne, top hat), hair, beard, cape, one prop (sword, scroll, goblet, telescope), faction color.
- **Reference sheet first:** every story renders one sheet per character (front, expressions, poses) before production. Never change a character's colors or kit mid-reel.

### 5.3 Expressions

| Expression | Brows | Eyes | Mouth | Extras |
|---|---|---|---|---|
| neutral | level | open, lids at 20% | small line | blink every 2–4 s |
| happy | raised, curved | slightly squinted | open smile | blush dots |
| smug | one raised, one flat | half-lidded, looking sideways | one-sided smirk | |
| angry | inner ends down hard | narrowed | open, teeth or shouting shape | anger mark, red tint |
| scared | inner ends up | wide, small pupils | wavy line | sweat drop |
| shocked | high | very wide, tiny pupils | round "O" | squash then stretch on the reaction |
| sad | inner ends up, drooping | lids at 40%, looking down | downturned | tear |
| determined | flat, low | narrowed, forward | tight line | |
| sly | one low | side glance | thin smile | |

Rules taken from the references: exaggerate. Tears that fly when running, a huge black shouting mouth, sweat drops in tense meetings, a smug grin on the villain before his fall. **One reaction close-up per key beat.**

### 5.4 Poses and motion

- Poses: idle, point, arms-up, arms-crossed, wave, hold, facepalm, shrug, walk cycle.
- **The body acts the emotion, not only the face:** a shaking hand, a slow turn, a step back, slumped shoulders (2027-01-01).
- Always alive: breathing (1–2% vertical squash at about 0.4 Hz), blinking, small head tilts. Never a frozen character for more than 1 s.
- Lip flap while that character "speaks" a quoted line.
- Reactions use **squash and stretch**: 1.15 → 1.0 over about 6 frames.
- Walks and marches: crowds move in sync, with a 2–4 px bob.

### 5.5 Crowds and armies

- Reference trick (measured in Gaugamela): one simple figure copied in **staggered rows**, the back rows smaller and lighter, with spears as long vertical lines to add texture. It reads as "huge army" instantly.
- Our crowds: rows of pawns in faction color, 3–6 rows, each row 85% the scale of the one in front and 8% lighter (atmospheric depth). Add 2–3 tall vertical elements (spears, banners) for rhythm. Put the leader in front, larger, in a contrasting trim.
- Show scale by contrast: one tiny army vs a wall of enemies, or a pan across a crowd that doesn't end.

---

## 6. Backgrounds and environments

### 6.1 Reference

- **Layered flat planes:** sky, horizon line, 1–2 dune or hill bands, foreground ground plane with a few doodled tufts and pebbles. Horizon at about 55% of frame height in 16:9.
- **Props tell the location:** Greek temple on a hill, palm tree, cactus, tents, trench sandbags, train platform.
- **Lots of plain white:** Gallipoli and Iran put characters on pure white for idea moments.
- **Dramatic set pieces** for big beats: burning acropolis on orange sky, shipwreck debris on blue sea, a red cape and a helmet left on the ground (death without gore).
- **Constantinople/Leningrad:** fully rendered, dense, textured AI-looking scenes. Rich, but faces drift between shots.
- **Prince reel:** a cross-section of the ground (soil layers) with the child as a tiny figure in a black shaft: the composition *is* the story.

### 6.2 Our rules

- **Three planes minimum:** far (sky and hills, low contrast, no outline), middle (buildings, ships, 3–4 px ink-soft lines), near (characters and props, full ink lines).
- **Vertical framing:** horizon at 55–62% of height (y about 1050–1200) so characters' feet sit around y 1150–1330 and the sky gives room for labels.
- **One location prop** that identifies the place in under a second.
- **A set built for this story.** Don't reuse the default sun, grass field or furnished room from other reels. Change the light, the architecture, the furniture and the time of day to fit this story (2027-01-01).
- **Texture and set dressing:** paper grain on everything, plus the set-dressing layers in section 15.4 (horizon trees, ground tufts and stones, weather, interior clutter). Scenes must look like a real place, not a flat colour field.
- **AI image backgrounds** (when OpenAI credits exist): environment plates only, never characters, prompted with the brand style prefix, and toned to the scene palette in 4.3.
- **Cross-sections and cutaways** are encouraged for "inside" stories (a mine, a ship's hull, a fortress wall, a borewell).
- **Death and violence:** symbolic only (the empty helmet, the fallen banner, a dark smoke column). No gore.

---

## 7. Maps

### 7.1 Reference

- **Family A maps:** a land silhouette in sand `#DECDA3` on white, a thick wobbly border in red `#AD0E0E` for an empire's extent, a red location pin, a yellow label chip. Movement is a **thick red arrow**; defense is a teal shield; conquered land is filled blue.
- **Constantinople:** black-and-white schematic maps with hatching, handwritten labels and a red dagger or "BLOCKED" marks.
- **Gaugamela tactics:** blue rectangles for units on white with thin arrows: chess-board clarity.
- **Prince reel:** no maps; place cards ("HARYANA" / "KURUKSHETRA") over the village instead.

### 7.2 Our ink-wash maps

- Parchment land `#F4E7C8` with a slightly wobbly 3 px ink coastline, sea in `#BFE3F0` or the scene's sea color at low saturation, paper grain on top.
- **Routes:** dotted stamp-red `#D7372B` lines that draw themselves over 0.8–1.2 s, ending in an arrowhead.
- **Markers:** red pulsing dots (scale 1 → 1.25 → 1, 0.8 s loop) with a tape label.
- **Territory:** faction color at 35–45% opacity with a 3 px ink border; grow it with a wipe when an empire expands.
- **Battle tactics:** top-down blocks in faction colors (rounded rectangles), arrows for moves, an ink "X" for a defeat.
- **Camera on maps:** start wide, then push in to the location (1.0 → 1.35 over the shot) while the route draws.
- Keep only the names the story needs (2–4 labels max).

---

## 8. Text on screen

### 8.1 Reference (measured)

| Element | Look | Placement and motion |
|---|---|---|
| Name / place label | Yellow `#FFD043` rounded rectangle, 6 px near-black `#1F120D` border, small kicker in brown `#684D1E` caps ("COMMANDER") over a heavy geometric sans title in `#141410` (looks like Montserrat ExtraBold/Black) | Top right. Salamis: the name first **slams in huge** across the middle (≈ 2× size), holds about 0.6 s, then the small chip pops in top-right and the big word fades. Gaugamela: the chip simply pops in (≈ 0.2 s). |
| Section words | White extra-bold caps with a dark outline ("GAUGAMELA", "NOW DARIUS") | Top right |
| Pointer callouts | Thin yellow line from a tiny label to the object | Drawn on in ≈ 0.5 s |
| Subtitles (Gaugamela, Iran) | Dark serif text on a cream pill `#EEDEC0`, about 40 px tall at 1080p | Bottom center. Too small for phones. |
| Constantinople | Black condensed caps on white ("1453", "53 DAYS"), hand-lettered banners, timeline rulers | Diagram pages |
| **Prince reel captions** | White bold sans (Inter-like) on a **dark rounded box** (black ≈ 70–80% opacity), 2–4 words, **one keyword in gold `#E9B145`** | Centered at **84–88% of the height** (y ≈ 1620–1700 on 1920) |
| Prince reel cards | Stat chips: white pill with ink border ("39 FT"), red pill ("60 FT"), yellow pill ("GHANTE"), tilted red stamp ("PHANS GAYA!"), big clock with a digital count "29:38" | In the empty part of the frame, usually upper third |
| **Vultures reel headlines** (instead of subtitles) | 1–3 huge condensed caps words (DIN-like), ink on light, one line or word in red, tiny caps footnote for every stat | Top 15–30% of the frame, two-stage reveal |

### 8.2 Our text system (use this)

**Fonts:** Lilita One (heavy rounded) for captions, titles and punch words; Special Elite (typewriter) for kickers, map labels and footnotes; Inter Bold for the watermark and small UI text.

| Element | Spec |
|---|---|
| **Phrase captions** (campfire mode) | Lilita One 104 px, uppercase, white fill, 14 px ink stroke, hard ink drop shadow 8 px down. 1–3 words per group, max about 18 characters. Keywords in accent `#FF5B3A`; good-news keywords in teal `#2EC4B6`. The spoken word grows slightly. Centered at y 1330 (pipeline `CAPTION_Y`). |
| **Headline cards** (trailer mode) | 1–3 words, 150–190 px, ink on parchment or white with stroke on dark, one keyword in stamp red, two-stage reveal (first word, then the punch word 0.3–0.5 s later). Upper third, y 300–700. Typewriter footnote 26–30 px under any statistic. No subtitles in this mode. |
| **Tape label** (names, places) | Torn masking tape `#F4E7C8` with a red edge, tilted −3° to 3°, typewriter kicker 32 px `#3A4166`, Lilita title 70 px ink. Slides in from the left with a spring (from −60 px, scaleX 0.2 → 1, about 0.3 s); holds 1.5–2.5 s; fades. Upper third, never in the top 220 px or the right 150 px. Replaces the reference's yellow chip. |
| **History stamp** (signature beat) | Red `#D7372B` rubber stamp, Lilita 150 px, typewriter sub-line 40 px, rotated −8°, slams from scale 2.6 → 1 with ink specks and a stamp hit. One to three per reel: the date, a shocking number, the verdict. |
| **Punch word** | One word, up to 190 px, white with 18 px ink stroke and a 12 px ink shadow, pops from 0.3 → 1 while rotating −14° → −4°. For "NO.", "BANNED", "1 FOOT". |
| **Stat chips** | Rounded pill, ink border 5 px, white or parchment fill, Lilita 60–80 px ("60 FT", "42 HOURS"). Pop in on the word. |
| **Time stamps** | A clock or counter card plus a tape label ("SATURDAY, 11 AM"). Use for tension in campfire stories. |

**Caption placement note.** The hit reels put captions low (84–88% of height), inside the zone Instagram's own caption overlay can cover. We keep ours at y 1330 (69%), which stays readable when the Instagram caption is expanded. Check every frame with `--safe`.

**Text rules:** one idea per frame; never more than about 6 words of non-caption text on screen at once; spell names exactly as in the research; everything uppercase except footnotes; minimum readable size on a phone is about 48 px.

---

## 9. Camera

### 9.1 Reference (from 5-fps strips)

- **Slow push-in or drift on almost every shot.** Family A: subtle, about 2–5% over a 4–6 s shot. Families B/C: the push-in is the only motion, about 3–5% per shot (eyeballed, not measured exactly).
- **Lateral pans** across armies and fleets to show scale.
- **Wide → close-up → wide**: wide shot for context, cut to a reaction close-up, back out.
- **Close-ups crop the head at the frame edges** (Darius's crown nearly touching the top, the face filling half the frame).
- **Shake** on impacts (ships colliding, cannons).

### 9.2 Our camera moves (pipeline `camera.move`)

| Move | Amount | Use |
|---|---|---|
| `static` | 1.0 | only with strong character animation, under 2 s |
| `push-in` | default 1.12 (up to 1.35) toward `focus` | the default: tension, attention on a face or an object |
| `pull-out` | 1.15 → 1.0 | reveal of scale ("and behind him… 100,000 men") |
| `pan-left` / `pan-right` | about 15% overscan | armies, fleets, walls, crowds |
| `rise` | about 10% | from ground to sky, hope, launch |
| `drift` | 1.03–1.06 | calm, reflective beats |
| shake | `shakeOnWord` / `shakeAt` | impacts, explosions, a slammed table. 6–10 frames, decaying. |

Rules: every shot has some motion (camera or character). Ease everything (no linear moves). Use a **punch-in** (an instant 1.0 → 1.25 cut) on a key word instead of a new image when the story needs emphasis but not a new location. Keep the subject inside the safe box at the end of every move.

**Shot sizes for vertical:** wide (whole scene, characters ≈ 20–30% of the height), medium (one or two pawns, ≈ 40–55%), close-up (face fills the middle third), extreme close-up (eyes or a prop, for the climax). Plan at least one close-up per 10 s. At the emotional peak the face fills about half the frame. Don't run more than two wide shots in a row, and cut in details (a hand, a letter, a door) (2027-01-01, editing-style.md 17.2).

---

## 10. Transitions

### 10.1 Reference (from 5-fps strips)

- **Gaugamela/Iran:** cross-dissolves of about 0.4–0.6 s between nearly every shot.
- **Salamis:** fast slide/wipe transitions (≈ 0.2 s) where a colored panel sweeps across.
- **Gallipoli:** mostly hard cuts.
- **Leningrad:** long soft dissolves of about 0.5–0.8 s.
- Occasional **iris/circle** reveals (Salamis: a ring around a boat).
- Prince reel: hard cuts on phrase starts, plus a recurring CRT/TV frame that returns as a motif.

### 10.2 Ours (pipeline `transition`)

| Transition | When |
|---|---|
| `cut` (default) | most changes, always on a phrase start. Reels want energy; dissolves feel slow. |
| `ink` | the brand iris: the next scene opens through a growing ink ring. Location or time jumps, at most 2–3 per reel. |
| `whip` | fast motion blur pan (≈ 0.2 s): action, "meanwhile", the other side. |
| `flash` | white flash (2–3 frames): impact, explosion, a camera flash, a revelation. |
| Match cut | same shape in two scenes (a cannonball → the sun, a crown → a broken crown). Plan at least one per reel when the story allows. |
| Freeze frame | a held frame with a stamp or label for "this is the moment". |

Never use a transition just for decoration. A sound goes with a transition only when it carries story (editing-style.md 13.4).

---

## 11. Effects

| Effect | Reference | Ours |
|---|---|---|
| Impact | cartoon explosion stars, smoke puffs, splinters, splash droplets | ink-splat burst + 6–10 debris shapes + short shake + optional flash |
| Speed | dust clouds behind chariots and horses | dust puffs in the ground color, speed lines in ink at 30% opacity |
| Emotion | sweat drops, flying tears, anger marks, swirl eyes (dizzy) | same vocabulary, drawn in our ink line |
| Fire / smoke | flat orange flames, black smoke column | flat 3-tone flame (`#FF5B3A`, `#F2B33D`, `#FBE7A1`), ink-grey smoke that drifts up |
| Water | wavy white lines on the sea, bubbles underwater | same, with a 2-tone sea |
| Weather | snow particles (Leningrad), sun rays | snow, rain, sun rays as simple particles over the scene |
| Light | one lantern glow in a dark scene | a soft radial glow (`#F2B33D` at 25–40%) as the only warm spot in a grim frame |
| Screens | Prince: CRT TV frame, scanlines, REC dot, a "LIVE" grid of 9 news screens | a recurring "frame within a frame" motif per series (a telegram, a newspaper, a TV) |
| Data | Vultures: tiny footnotes, a clock badge, organ diagrams with callout lines | stat chips, typewriter footnotes, cutaway diagrams with ink callouts |
| Finish | none (A), heavy texture (B/C) | paper grain + soft vignette on every frame |

---

## 12. Scene composition (9:16)

**Grid:** split the 1080 × 1920 canvas into thirds. Top third (y 220–640): labels, stamps, headlines. Middle third (y 640–1280): the subject (faces, the action). Lower band (y 1280–1540): captions; feet and ground line just above them. Below y 1540 and the right 150 px: nothing essential.

**Rules**
1. **One subject per frame.** If you need two, use a clear two-shot (facing each other, the higher one has the power).
2. **The eye goes to the most saturated, highest-contrast spot.** Put the accent color on the subject only.
3. **Leave 10–15% empty space** (sky, wall, white) for text.
4. **Direction means something:** the "good" side or the mover enters from the left; the threat from the right or from above.
5. **Scale = drama:** tiny figure vs a huge wall/army/ship for odds; a huge face for emotion.
6. **Keep faces out of the caption band** when captions are on.

**Ready-made layouts**

| Layout | Composition | Use for |
|---|---|---|
| Hero close-up | face in the middle third, shoulders cut by the frame, tape label top-left | introducing a person, a reaction |
| Standoff | two pawns facing each other across the frame, ground line at y 1250, labels above each | rivalries, negotiations, betrayals |
| Army vs army | top half one faction, bottom half the other, or a horizon dividing them | battles, odds |
| Tiny vs huge | small pawn at the bottom of the middle third, the huge object filling the top | impossible odds, awe |
| Map | the map fills the safe box, route drawing, marker + tape label | geography in under 3 s |
| Stat card | parchment or dark background, one big number stamp, footnote | numbers made physical |
| Cutaway | cross-section (ground, ship, wall) with the character inside | "inside" stories |
| Split screen | two panels side by side or stacked, same framing | then vs now, expectation vs reality |
| Object insert | one prop huge in frame (a letter, a pill, a coin) | the clue, the twist, the culprit |
| Symbol ending | one object or a landscape at sunset, camera drifting | the moral, the loop back to the hook |

---

## 13. Per-scene spec (fill this in the storyboard)

For every scene: duration, narration, characters (with expression and pose), action, background (scene palette from 4.3), camera move and amount, labels/stamps/punch words, effects, sound cues, transition in. The pipeline's `storyboard.json` has a field for each.

---

## 14. Quick checklist before rendering

- [ ] Scene 1 is a hook taken from the story itself (its most striking moment in one line), then the story continues from its start (nikhi rule, 2026-12-12; editing-style.md 15a).
- [ ] Frame 1 shows the hook event itself. Second surprise by about 6 s, first "but" by about 10 s, no setup-only line in the first 15 s (editing-style.md 17.1).
- [ ] nikhi approved one still per shot before animation (17.3).
- [ ] Contact sheet checked: a face fills about half the frame at the emotional peak; no more than two wide shots in a row; no set reused from another reel; nobody floats, nothing cuts through anything, captions cover no face or body.
- [ ] The last line gives a specific person a reason to send the reel (17.3).
- [ ] AI-generated flag is on for the Instagram post (17.4).

- [ ] 1080×1920, 30 fps, 30–60 s, watermark on.
- [ ] Every character has a reference sheet and the same kit in every shot.
- [ ] Faction colors differ in hue and value; leaders stand out.
- [ ] Each scene uses one palette from 4.3; accents are the only saturated pixels.
- [ ] Outlines are ink navy, thickness scaled to size.
- [ ] Something moves in every shot; at least one close-up every 10 s.
- [ ] A picture change every 2.5–5 s, on phrase starts.
- [ ] Text: one idea per frame, keyword highlighted, nothing in the top 220 / bottom 380 / right 150 px (`--safe`).
- [ ] At least one history stamp, one tape label, one map or stat card where the story allows.
- [ ] No bean heads, yellow chips, cream subtitle pills or other copied identity.
- [ ] Cover reads in the 4:5 and 1:1 crops.
- [ ] `npm run qa -- <id>` passes: every date, number and month on screen is said in the narration at that moment; no line names a thing that is not shown; no sparse scenes (section 15).

---

## 15. Script, audio and screen must match (rule from 2026-12-05)

nikhi: "Sometimes audio says another date and scene shows another. Add more details to scene visuals and ensure that what is being shown in scenes matches the script and audio."

### 15.1 One source of truth

- **The narration is the only source of facts on screen.** Every date, day, month, year, number, unit, name and place shown on screen (labels, stamps, punch words, end cards, calendars, newspapers, signs, map markers, the office wall calendar) must be said in the narration **while it is on screen** (it may be said up to 2 s before it appears, or earlier in the same scene).
- **Same value, same unit, same precision.** If the voice says "two miles", the stamp says "2 MILES", not "3 KM". If the voice says "about seven degrees", the screen says "7°", not "7.2°". If the voice says "December 1971", the label says "DECEMBER 1971", not "24 DECEMBER 1971". Want the exact day on screen? Then say the day in the script.
- **No extra dates or numbers in kickers.** Flight numbers, death tolls, "36 HOURS", "~12 YEARS", "1375": either write them into the narration or leave them off. Context words without numbers (a role, "HER FATHER · BIOLOGIST") are fine.
- **Never a date the storyboard did not set.** Components show no default dates (wall calendar, tear-off calendar and newspaper headers are blank unless the storyboard gives the text).
- **Deliberate exceptions** carry `"qa": "why"` on that element (for example a ship's name painted on its hull). They are listed as WAIVED in the QA report.

### 15.2 Timing follows the voice

- Scene cuts come from the word timestamps of the real take (`resolve.mjs`), never hand timing.
- Every label, stamp, punch and fact-carrying object appears with `onWord` on the word that says that fact, not `at:` offsets. A label carrying "1983" appears on "1983", not on "Midnight" 11 s earlier.
- No spoken word may cross a scene cut.
- After the voice is made, speech-to-text of the real audio (`scripts/asr_check.py`) is compared with the script: if the voice says "twelve twenty-four" where the script says 1324, the reel fails before it is rendered. Redo that take.

### 15.3 Every line is pictured

- When the line names a thing (a plane, the Amazon, rain, a ship, fire, a station, a newspaper, gold, missiles), that thing is on screen in that scene. "A plane over the Amazon" shows the plane **and** the jungle canopy below it.
- Night lines are night scenes; day lines are day scenes.

### 15.4 Scene detail (replaces "at most a few doodle tufts")

- **At least three story elements per scene**: characters, crowds, props or a map, chosen from the line (who is there, what they hold, what is around them). A lone character on a plain background is not a scene.
- **Set dressing on every background** (`src/brand/dressing.json`, drawn by `src/components/Dressing.tsx`): far trees, grass, stones, birds, telegraph poles, skylines, dunes, palms, smoke on the horizon, ice floes, picture frames, a clock, a lamp, filing cabinet and papers; and in front: ferns, vines, rain, snow, fog, fireflies, dust motes, embers, bubbles, sandbags, barbed wire, wave crests, rubble. Every background kind has defaults; a scene adds the ones its line needs with `background.addDressing` (for example `["canopy", "rain"]` for a storm over the Amazon) or replaces them with `background.dressing`. `docs/dressing-packs.jpg` shows them all.
- **Period and place details**: pick props, costume and dressing that fit the year and country (sandbags and barbed wire for 1914, telegraph poles for 1920s Japan, dunes and palms for Mali and Cairo, ice floes for the Weddell Sea).
- Keep the caption band (y 1280–1480) and faces readable: dressing never covers a face or sits behind caption words at full contrast.

### 15.5 The gate

`npm run qa -- <id>` (scripts/qa_sync.mjs) runs on `save()` of every Python storyboard (static mode, before the voice) and again in `npm run render` after the voice (with speech-to-text). FAIL stops the render: number, month, unit, hidden default, transcript, audio (ASR), cue and cut errors. WARN is printed for unspoken names, lines with nothing pictured, day/night clashes and sparse scenes; `--strict` makes those fail too.
