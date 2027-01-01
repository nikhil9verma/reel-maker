# Brand identity: Ink & Parchment Pawns

Original look for the page, built to be clearly different from the stickman-history genre
(see the "do not copy" list in `editing-style.md`).

The complete animation reference, with colors measured from the reference videos, scene palettes,
expressions, text, camera and composition rules, is [STYLE-GUIDE.md](STYLE-GUIDE.md).

![King sheet](character-sheet-king.png)
![General sheet](character-sheet-general.png)

## Characters: "pawns"

- **Silhouette:** one egg-shaped piece, like a chess pawn. Head and body are the same shape, the face sits in the top third. No separate round head, no stick limbs.
- **Face:** big oval eyes with coloured irises and visible eyelids, thick brows that carry emotion, small curl nose, mouth shapes per expression.
- **Body:** skin on top, costume painted on the lower half with a belt and trim V; noodle arms with mitten hands; stubby legs; one soft shadow tone on the far side.
- **Outline:** ink navy `#1E2340`, never pure black.
- **Identity comes from costume + faction colour** (headgear, beard, cape, prop). Ready-made faction sets are in `src/brand/theme.ts`.
- **Expressions:** neutral, happy, smug, angry, scared, shocked, sad, determined, sly. Extras: sweat, tears, anger mark. Automatic blinking and breathing.
- **Poses:** idle, point, arms-up, arms-crossed, wave, hold, facepalm, shrug. Walk cycle for marching.
- **Consistency:** characters are drawn by code from a `CharacterSpec`, so they are identical in every shot and every reel. Each story defines its cast once in the storyboard; render a reference sheet for each character before production.

## Palette

| Token | Hex | Use |
|---|---|---|
| ink | `#1E2340` | outlines, caption stroke |
| parchment | `#F4E7C8` | labels, maps |
| paper | `#FBF6EA` | sheets, light backgrounds |
| stamp red | `#D7372B` | history stamp, map routes, tape edge |
| accent | `#FF5B3A` | caption keywords, punch words |
| accent alt | `#2EC4B6` | second keyword colour (good news, "test") |
| gold | `#F2B33D` | crowns, trims |

## Type

- Captions and titles: **Lilita One** (heavy rounded), uppercase, white fill, 14 px ink stroke, hard ink drop shadow.
- Kickers and map labels: **Special Elite** (typewriter).

## Signature elements

- **History stamp:** a red rubber stamp slams a date or fact onto the screen with ink specks and a stamp hit. This is the page's recurring beat.
- **Tape labels:** torn masking tape with a red edge, typewriter kicker and bold title, sliding in from the left. Replaces coloured name chips.
- **Ink-wash maps:** parchment land shapes with wobbly ink edges, self-drawing dotted red routes with an arrowhead, pulsing markers.
- **Ink iris transition:** the next scene opens through a growing ink ring.
- **Paper grain + soft vignette** on every frame.

## Layout (1080×1920)

- Keep essentials out of the top 220 px, bottom 380 px and right 150 px (Instagram UI).
- Characters in the middle third (feet around y 1150–1330), captions centred at y 1330, labels in the upper third.
- Check covers in the 4:5 (1080×1350) and 1:1 centre crops (`--safe` draws them).
