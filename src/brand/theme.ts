/**
 * Brand identity: "Ink & Parchment Pawns".
 *
 * Deliberately different from the stickman-history genre:
 *  - characters are one-piece "pawn" capsules (head and body are one shape, face in the top third),
 *    not round heads on stick bodies;
 *  - outlines are deep ink navy, never pure black;
 *  - labels are torn masking tape with typewriter kickers, not coloured chips;
 *  - the recurring signature beat is the red "history stamp" slamming dates onto the screen.
 */
export const INK = '#1E2340';

export const palette = {
  ink: INK,
  inkSoft: '#3A4166',
  parchment: '#F4E7C8',
  parchmentDark: '#E2CFA1',
  paper: '#FBF6EA',
  stampRed: '#D7372B',
  accent: '#FF5B3A', // keyword highlight, brand accent
  accentAlt: '#2EC4B6', // secondary accent (teal) for "good news" keywords
  gold: '#F2B33D',
  sky: '#BFE3F0',
  skyWarm: '#F7D8A8',
  night: '#1B2245',
  sea: '#2F7FA6',
  seaDark: '#1F5C7E',
  sand: '#E9C98B',
  grass: '#8DBF6A',
  rock: '#9C7B5B',
  white: '#FFFFFF',
  shadow: 'rgba(30,35,64,0.22)',
};

/** Faction colours are chosen per story; these are ready-made sets that read well together. */
export const factions = {
  blue: {main: '#3D6FD8', dark: '#2A4FA3', trim: '#F2B33D'},
  crimson: {main: '#C8323A', dark: '#8F1F27', trim: '#F4E7C8'},
  gold: {main: '#E7A93A', dark: '#B67C1C', trim: '#6B2FA0'},
  purple: {main: '#7B45C2', dark: '#55288F', trim: '#F2B33D'},
  green: {main: '#3E9C5A', dark: '#2A6E3E', trim: '#F4E7C8'},
  khaki: {main: '#A89260', dark: '#7A6840', trim: '#4A3B22'},
  grey: {main: '#8A93A6', dark: '#5E667A', trim: '#E8EBF2'},
  white: {main: '#F1EEE6', dark: '#C9C3B4', trim: '#3D6FD8'},
} as const;

export const skinTones = ['#F6D2B4', '#E8B48F', '#C98F64', '#9C6A45', '#6E4A30'] as const;

export const fonts = {
  caption: '"Lilita One", "Arial Black", sans-serif',
  title: '"Lilita One", "Arial Black", sans-serif',
  typewriter: '"Special Elite", "Courier New", monospace',
  body: '"Inter", Arial, sans-serif',
};

/** Instagram Reels interface-safe area for 1080x1920. */
export const SAFE = {
  width: 1080,
  height: 1920,
  top: 220,
  bottom: 380,
  left: 60,
  right: 150,
};
export const SAFE_BOX = {
  x: SAFE.left,
  y: SAFE.top,
  w: SAFE.width - SAFE.left - SAFE.right,
  h: SAFE.height - SAFE.top - SAFE.bottom,
};
/** Vertical band for captions: just below centre, above the bottom UI. */
export const CAPTION_Y = 1330;

/** Channel watermark on every reel (nikhi, 2026-12-03): small, semi-transparent, top-left inside the safe area,
 * clear of the right-side buttons and the bottom caption/UI zone. Storyboard `watermark` overrides or disables it. */
export const WATERMARK = {text: 'anime.history.reels', x: SAFE.left, y: SAFE.top + 12, size: 30, opacity: 0.6};
