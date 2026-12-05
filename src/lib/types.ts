/**
 * Storyboard schema. One JSON file per reel (reels/<id>/storyboard.json) drives
 * the video (Remotion), the voice (ElevenLabs), the art (OpenAI) and the mix (ffmpeg).
 *
 * Timing: authors never hand-time scenes. `scripts/resolve.mjs` maps each scene's
 * narration onto the word timestamps that came back from TTS and writes
 * reels/<id>/timeline.json with absolute seconds. Cues anchor to a word with
 * `onWord` (first match inside the scene) or to a scene-relative `at` in seconds.
 */

export type Expression =
  | 'neutral'
  | 'happy'
  | 'smug'
  | 'angry'
  | 'scared'
  | 'shocked'
  | 'sad'
  | 'determined'
  | 'sly'
  // Added for the Yamaguchi reel: a wider emotional range, so faces track each scene.
  | 'terrified'
  | 'pain'
  | 'grief'
  | 'relieved'
  | 'tender'
  | 'skeptical'
  | 'exhausted'
  | 'hopeful';

export type Pose = 'idle' | 'point' | 'arms-up' | 'arms-crossed' | 'wave' | 'hold' | 'facepalm' | 'shrug';

export type Headgear =
  | 'none'
  | 'crown'
  | 'crested-helmet'
  | 'round-helmet'
  | 'turban'
  | 'fez'
  | 'laurel'
  | 'bicorne'
  | 'top-hat'
  | 'hood'
  | 'tall-crown'
  | 'peaked-cap'
  | 'ushanka'
  | 'wide-hat'
  | 'pickelhaube'
  | 'mitre';

export type Hair = 'none' | 'short' | 'long' | 'bun' | 'curly';
export type Beard = 'none' | 'stubble' | 'short' | 'long' | 'mustache' | 'braided';
export type Prop = 'none' | 'spear' | 'sword' | 'scroll' | 'shield' | 'torch' | 'cigar' | 'map' | 'goblet' | 'rifle' | 'telescope' | 'orb' | 'hammer' | 'baby' | 'toothbrush' | 'crate' | 'rod' | 'vodka' | 'beer' | 'pipe' | 'drum' | 'cigarette' | 'book';

/** Reference sheet for one character. Keep these stable across a reel (and a series). */
export interface CharacterSpec {
  name: string;
  /** Kicker shown on name cards, e.g. "KING OF PERSIA". */
  role?: string;
  skin: string;
  /** Main costume colour (lower body tunic). */
  outfit: string;
  /** Darker costume tone for belt, sleeves. */
  outfitDark?: string;
  /** Trim / accessory colour. */
  trim?: string;
  eyeColor?: string;
  headgear?: Headgear;
  headgearColor?: string;
  hair?: Hair;
  hairColor?: string;
  beard?: Beard;
  cape?: boolean;
  capeColor?: string;
  prop?: Prop;
  /** 1 = standard. Use 1.15 for big/important characters, 0.85 for soldiers. */
  height?: number;
  /** 1 = standard. Wider for heavy characters. */
  girth?: number;
  /** Animal variant of the pawn silhouette (no costume, animal features). */
  animal?: 'pig' | 'dog' | 'bear' | 'emu';
  /** Round wire spectacles (Ambedkar). */
  glasses?: boolean;
}

export interface ReactCue {
  expression: Expression;
  onWord?: string;
  at?: number;
  pose?: Pose;
  tears?: boolean;
  sweat?: boolean;
  anger?: boolean;
  /** Squash-and-stretch pop on the change (default true). */
  pop?: boolean;
}

export interface Placement {
  /** Key into storyboard.cast. */
  who: string;
  /** Centre-bottom position in the 1080x1920 frame. */
  x: number;
  y: number;
  scale?: number;
  facing?: 'left' | 'right';
  expression?: Expression;
  /** Expression change(s) mid-scene, anchored to a word or a time. An array chains several
   *  changes (e.g. hopeful → shocked → terrified). Faces morph over ~0.25 s, and a reaction can
   *  switch the emotion extras (tears, sweat, anger) on or off. */
  react?: ReactCue | ReactCue[];
  pose?: Pose;
  /** Lip-flap while narration is playing. Default false (narrator is off-screen). */
  talking?: boolean;
  walk?: boolean;
  /** Entrance animation. */
  enter?: 'none' | 'pop' | 'slide-left' | 'slide-right' | 'drop';
  /** Little extras. */
  sweat?: boolean;
  tears?: boolean;
  anger?: boolean;
  /** Ghost: halo, translucent, floats. */
  ghost?: boolean;
  /** Frozen in place: desaturated icy tint and a cap of snow (Rezang La). */
  frozen?: boolean;
  /** Wounded: head bandage + cheek dressing. */
  bandage?: boolean;
  /** Appear on a word / at a time (with `enter`), otherwise from scene start. */
  onWord?: string;
  at?: number;
}

export interface Crowd {
  who: string;
  x: number;
  y: number;
  rows: number;
  cols: number;
  spacingX?: number;
  spacingY?: number;
  scale?: number;
  facing?: 'left' | 'right';
  march?: boolean;
  expression?: Expression;
}

export interface LabelCue {
  kicker?: string;
  title: string;
  x?: number;
  y?: number;
  onWord?: string;
  at?: number;
  hold?: number;
  tilt?: number;
}

export interface StampCue {
  text: string;
  sub?: string;
  onWord?: string;
  at?: number;
  x?: number;
  y?: number;
}

export interface PunchCue {
  text: string;
  /** Vertical centre in px (default 810). */
  y?: number;
  onWord?: string;
  at?: number;
  color?: string;
}

export interface Route {
  /** Points in frame coordinates. */
  points: [number, number][];
  color?: string;
  onWord?: string;
  at?: number;
  duration?: number;
  dashed?: boolean;
}

export interface MapSpec {
  /** Land shapes as SVG path data in 1080x1920 frame coordinates. */
  land: {d: string; fill?: string; label?: string; labelAt?: [number, number]}[];
  routes?: Route[];
  markers?: {x: number; y: number; label: string; onWord?: string; at?: number; color?: string}[];
}

export type ObjectKind = 'ship' | 'cannon' | 'potatoes' | 'cabin' | 'flag' | 'grave' | 'bottle' | 'island' | 'smoke' | 'coin' | 'fence'
  | 'bicycle' | 'rocket' | 'church' | 'palm' | 'glowcloud' | 'moon' | 'lander' | 'newspaper' | 'planet'
  | 'plane' | 'leaflets' | 'bush' | 'books' | 'letter'
  | 'submarine' | 'destroyer' | 'depthcharge' | 'torpedo' | 'thermometer' | 'globe'
  | 'mushroom' | 'train' | 'rubble' | 'ointment' | 'parachute'
  | 'radio' | 'storybook' | 'chains' | 'desk' | 'doves' | 'wire'
  | 'trench' | 'boulder' | 'sheep' | 'burst' | 'flare'
  | 'missileboat' | 'missile' | 'oiltanks' | 'cargo'
  | 'warnscreen' | 'console' | 'phone' | 'satellite' | 'sunclouds' | 'radar'
  | 'xmastree' | 'notes' | 'football' | 'gift' | 'lightning' | 'seat' | 'stream' | 'capsule' | 'co2filter'
  | 'stationsign' | 'pedestal' | 'calendar' | 'endurance' | 'ice' | 'lifeboat' | 'wave' | 'mountains'
  | 'well' | 'gnomon' | 'sun' | 'diagram' | 'pyramids' | 'camel' | 'goldpile' | 'chart' | 'tombs' | 'stormclouds';

/** Drawn set pieces and props placed in a scene (brand style: ink outline, flat fill). */
export interface SceneObject {
  kind: ObjectKind;
  /** Centre-bottom position in the 1080x1920 frame. */
  x: number;
  y: number;
  scale?: number;
  facing?: 'left' | 'right';
  /** Variant, e.g. flag: 'us' | 'uk'; ship: 'uk' | 'us'. */
  variant?: string;
  /** Text painted on the object (grave, coin). */
  text?: string;
  enter?: 'none' | 'pop' | 'drop' | 'slide-left' | 'slide-right' | 'rise';
  /** Appear on a word / at a time (otherwise visible from scene start). */
  onWord?: string;
  at?: number;
  /** Gentle bob (ships on water). */
  bob?: boolean;
  /** Slow horizontal drift in px/s (ships sailing in). */
  drift?: number;
  /** Vertical fall in px/s (parachutes, debris). */
  fall?: number;
  /** Cannon/ship fire: muzzle flash + smoke at this word/time. Rocket: lift-off. Lander: touchdown burn. */
  fireOnWord?: string;
  fireAt?: number;
  /** Draw behind characters (default true). */
  behind?: boolean;
  /** Seconds after fire when a hit ship starts to sink (destroyer, cargo). Omit = never sinks. */
  sinkAfter?: number;
}

export type BackgroundKind = 'sky' | 'sunset' | 'night' | 'sea' | 'parchment' | 'image' | 'flat' | 'interior' | 'space' | 'lunar' | 'jungle' | 'underwater' | 'subinterior' | 'town' | 'office' | 'tunnel' | 'paris' | 'cell' | 'study' | 'snow' | 'bunker';

export interface Background {
  kind: BackgroundKind;
  /** For kind=image: file under public/ (written by scripts/images.mjs). */
  src?: string;
  /** For kind=image: prompt (brand style prefix is added automatically). */
  prompt?: string;
  color?: string;
  ground?: string;
  /** For kind=image: drawn background to use if the image could not be generated. */
  fallback?: Exclude<BackgroundKind, 'image'>;
  /** Set dressing packs (src/brand/dressing.json): replaces the kind's defaults; 'none' = bare. */
  dressing?: DressingPack[] | 'none';
  /** Extra set dressing on top of the kind's defaults. */
  addDressing?: DressingPack[];
}

export type DressingPack =
  | 'trees' | 'palms' | 'canopy' | 'grass' | 'rocks' | 'poles' | 'skyline' | 'dunes' | 'smoke-far' | 'ice-floes'
  | 'frames' | 'lamp' | 'papers' | 'seaweed' | 'ink-vignette' | 'debris-light' | 'birds' | 'gulls'
  | 'ferns' | 'vines' | 'rain' | 'snowfall' | 'fog' | 'fireflies' | 'motes' | 'embers' | 'bubbles' | 'sandbags' | 'barbed' | 'waves-fg' | 'debris';

export type CameraMove = 'static' | 'push-in' | 'pull-out' | 'pan-left' | 'pan-right' | 'rise' | 'drift';

export interface Camera {
  move: CameraMove;
  /** Zoom amount, 1 = none. */
  amount?: number;
  /** Focus point for push-in. */
  focus?: [number, number];
  shakeOnWord?: string;
  shakeAt?: number;
}

export type Transition = 'cut' | 'ink' | 'whip' | 'flash';

export interface SfxCue {
  /** File name in audio-library/sfx without extension, or a path. */
  sfx: string;
  onWord?: string;
  at?: number;
  gainDb?: number;
  /** Cut the effect after this many seconds (hard stop before a silence). */
  dur?: number;
}

export interface Scene {
  id: string;
  narration: string;
  background: Background;
  camera?: Camera;
  characters?: Placement[];
  crowds?: Crowd[];
  labels?: LabelCue[];
  stamp?: StampCue;
  punch?: PunchCue;
  map?: MapSpec;
  objects?: SceneObject[];
  impactOnWord?: string;
  /** Atomic flash: the frame burns to white on this word, holds, then fades over ~1.4 s. */
  whiteoutOnWord?: string;
  /** Transition INTO this scene. */
  transition?: Transition;
  sfx?: SfxCue[];
  /** Voice delivery for this scene: light | normal | tense | action | weighty | punchline, or explicit settings (see editing-style.md section 13). */
  delivery?: 'light' | 'normal' | 'tense' | 'action' | 'weighty' | 'punchline' | {speed?: number; stability?: number; style?: number; gapScale?: number; gainDb?: number};
  /** Hold silence (seconds) after this scene's narration, e.g. before a reveal. */
  pauseAfter?: number;
  /** Closing title card that stays to the end of the reel (e.g. "Happy Navy Day"). */
  endCard?: {title: string; sub?: string; onWord?: string; at?: number; flag?: string};
  notes?: string;
}

export interface Storyboard {
  id: string;
  title: string;
  fps?: number;
  /** Match every score cue to this loudness (LUFS) before its gainDb, so cues from different sources sit at the same level. */
  scoreLufs?: number;
  /** Multiplies every scene's voice speed (for slow-reading voices; capped at 1.2). */
  voiceSpeed?: number;
  /** Turn off automatic SFX on transitions, labels, stamps etc. (place story hits by hand). */
  autoSfx?: boolean;
  /** Words to highlight in captions (case-insensitive, punctuation ignored). */
  keywords?: string[];
  /** Keywords drawn in the secondary accent colour. */
  keywordsAlt?: string[];
  cast: Record<string, CharacterSpec>;
  music?: {track: string; gainDb?: number; startAt?: number};
  /** Scene-driven score: each cue plays from scene `from` to the end of scene `to` (default: same scene). */
  score?: ScoreCue[];
  scenes: Scene[];
}

export interface ScoreCue {
  track: string;
  from: string;
  to?: string;
  gainDb?: number;
  /** Offset into the track (s). */
  startAt?: number;
  fadeIn?: number;
  fadeOut?: number;
  /** Seconds to start before/after the scene boundary (negative = earlier). */
  shift?: number;
  /** Seconds added to the end (negative = stop early, e.g. to cut the music before a reveal). */
  endShift?: number;
}

export interface Word {
  text: string;
  start: number;
  end: number;
}

/** Output of scripts/resolve.mjs: storyboard plus absolute timing. */
export interface ResolvedScene extends Scene {
  start: number;
  end: number;
  words: Word[];
  /** Absolute times of resolved cues. */
  t: Record<string, number>;
}

export interface Timeline {
  id: string;
  fps: number;
  duration: number;
  words: Word[];
  keywords: string[];
  keywordsAlt: string[];
  cast: Record<string, CharacterSpec>;
  scenes: ResolvedScene[];
  sfx: {file: string; at: number; gainDb: number}[];
  music?: {track: string; gainDb?: number; startAt?: number};
  score?: {track: string; start: number; end: number; gainDb?: number; startAt?: number; fadeIn?: number; fadeOut?: number}[];
  /** Mixed audio under public/ (set after mixing), used for preview in Studio. */
  audio?: string;
  showSafeArea?: boolean;
  /** Channel watermark text; default 'anime.history.reels', false hides it. */
  watermark?: string | false;
}
