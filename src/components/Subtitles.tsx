import React, {useMemo} from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {CAPTION_Y, fonts, palette, SAFE} from '../brand/theme';
import type {Word} from '../lib/types';

/**
 * Big animated word-group captions.
 *  - 1 to 3 words per group (breaks on punctuation and long words), max ~18 characters.
 *  - The word being spoken grows slightly; keywords get the brand accent fill.
 *  - Sits just below centre inside the Instagram safe area (clear of the right-side buttons).
 */
export interface SubtitleProps {
  words: Word[];
  keywords?: string[];
  keywordsAlt?: string[];
  /** Override vertical centre (px). Use when a scene has key action at the caption band. */
  y?: number;
  maxChars?: number;
}

const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}']/gu, '');

export function groupWords(words: Word[], maxChars = 18, maxWords = 3): Word[][] {
  const groups: Word[][] = [];
  let cur: Word[] = [];
  let len = 0;
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const prev = words[i - 1];
    const gap = prev ? w.start - prev.end : 0;
    const wouldBe = len + (cur.length ? 1 : 0) + w.text.length;
    if (cur.length && (wouldBe > maxChars || cur.length >= maxWords || gap > 0.35)) {
      groups.push(cur);
      cur = [];
      len = 0;
    }
    cur.push(w);
    len += (cur.length > 1 ? 1 : 0) + w.text.length;
    if (/[.!?;:,—]$/.test(w.text)) {
      groups.push(cur);
      cur = [];
      len = 0;
    }
  }
  if (cur.length) groups.push(cur);
  return groups;
}

export const Subtitles: React.FC<SubtitleProps> = ({words, keywords = [], keywordsAlt = [], y = CAPTION_Y, maxChars = 18}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const groups = useMemo(() => groupWords(words, maxChars), [words, maxChars]);
  const kw = useMemo(() => new Set(keywords.map(norm)), [keywords]);
  const kwAlt = useMemo(() => new Set(keywordsAlt.map(norm)), [keywordsAlt]);

  // Active group: last group whose first word has started, kept on screen until the next one starts
  // (or 0.6 s after its last word, whichever is sooner).
  let gi = -1;
  for (let i = 0; i < groups.length; i++) if (groups[i][0].start <= t + 0.02) gi = i;
  if (gi < 0) return null;
  const g = groups[gi];
  const next = groups[gi + 1];
  const hideAt = Math.min(next ? next[0].start : Infinity, g[g.length - 1].end + 0.6);
  if (t > hideAt) return null;

  const enterFrame = Math.round(g[0].start * fps);
  const pop = spring({frame: frame - enterFrame, fps, config: {damping: 12, stiffness: 220, mass: 0.6}});
  const scale = interpolate(pop, [0, 1], [0.7, 1]);
  const lift = interpolate(pop, [0, 1], [24, 0]);

  const centreX = SAFE.left + (SAFE.width - SAFE.left - SAFE.right) / 2;
  const width = SAFE.width - SAFE.left - SAFE.right - 40;

  return (
    <div
      style={{
        position: 'absolute',
        left: centreX - width / 2,
        width,
        top: y,
        transform: `translateY(-50%) translateY(${lift}px) scale(${scale})`,
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: '0 40px',
        fontFamily: fonts.caption,
        fontSize: 104,
        lineHeight: 1.05,
        textTransform: 'uppercase',
        letterSpacing: 1,
      }}
    >
      {g.map((w, i) => {
        const active = t >= w.start - 0.03 && t < (g[i + 1]?.start ?? hideAt);
        const isKw = kw.has(norm(w.text));
        const isAlt = kwAlt.has(norm(w.text));
        const fill = isKw ? palette.accent : isAlt ? palette.accentAlt : palette.white;
        const spoken = t >= w.start - 0.03;
        const wordPop = spring({frame: frame - Math.round(w.start * fps), fps, config: {damping: 10, stiffness: 300, mass: 0.5}});
        const s = isKw || isAlt ? interpolate(wordPop, [0, 1], [1.2, 1.04]) : active ? 1.04 : 1;
        return (
          <span
            key={i}
            style={{
              color: fill,
              opacity: spoken ? 1 : 0.55,
              transform: `scale(${s}) rotate(${isKw ? -2 : 0}deg)`,
              display: 'inline-block',
              WebkitTextStroke: `14px ${palette.ink}`,
              paintOrder: 'stroke fill',
              textShadow: `0 8px 0 ${palette.ink}`,
            }}
          >
            {w.text.replace(/[,;:]$/, '')}
          </span>
        );
      })}
    </div>
  );
};
