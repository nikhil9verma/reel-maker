import React from 'react';
import {AbsoluteFill, Audio, CalculateMetadataFunction, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {SceneView} from '../components/SceneView';
import {Subtitles} from '../components/Subtitles';
import {PaperGrain, SafeAreaGuide, Watermark} from '../components/Overlays';
import {palette} from '../brand/theme';
import type {Timeline} from '../lib/types';
import {sampleTimeline} from '../lib/sampleTimeline';

export type ReelProps = {timeline: Timeline; muted?: boolean};

const TRANS = 0.32; // seconds

export const calculateReelMetadata: CalculateMetadataFunction<ReelProps> = ({props}) => {
  const fps = props.timeline.fps ?? 30;
  return {fps, durationInFrames: Math.max(1, Math.ceil(props.timeline.duration * fps)), width: 1080, height: 1920};
};

export const Reel: React.FC<ReelProps> = ({timeline, muted}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const scenes = timeline.scenes;
  let i = scenes.findIndex((s) => t >= s.start && t < s.end);
  if (i < 0) i = t < scenes[0].start ? 0 : scenes.length - 1;
  const scene = scenes[i];
  const prev = scenes[i - 1];
  const kind = scene.transition ?? 'cut';
  const into = t - scene.start;
  const inTrans = prev && kind !== 'cut' && into < TRANS;
  const p = inTrans ? interpolate(into, [0, TRANS], [0, 1], {extrapolateRight: 'clamp'}) : 1;
  const ease = 1 - Math.pow(1 - p, 3);

  let current: React.ReactNode = <SceneView scene={scene} cast={timeline.cast} t={t} />;
  let under: React.ReactNode = null;
  if (inTrans) {
    under = <SceneView scene={prev} cast={timeline.cast} t={t} />;
    if (kind === 'ink') {
      // ink blot iris reveal, centred on the action band
      current = <AbsoluteFill style={{clipPath: `circle(${ease * 125}% at 50% 46%)`}}>{current}</AbsoluteFill>;
    } else if (kind === 'whip') {
      current = <AbsoluteFill style={{transform: `translateX(${(1 - ease) * 1080}px)`, filter: `blur(${(1 - ease) * 10}px)`}}>{current}</AbsoluteFill>;
      under = <AbsoluteFill style={{transform: `translateX(${-ease * 1080}px)`, filter: `blur(${ease * 10}px)`}}>{under}</AbsoluteFill>;
    } else if (kind === 'flash') {
      under = null;
    }
  }

  return (
    <AbsoluteFill style={{background: palette.ink}}>
      {under}
      {current}
      {inTrans && kind === 'ink' && (
        <AbsoluteFill style={{pointerEvents: 'none'}}>
          <svg width={1080} height={1920}>
            <circle cx={540} cy={883} r={ease * 1250} fill="none" stroke={palette.ink} strokeWidth={60 * (1 - ease) + 6} />
          </svg>
        </AbsoluteFill>
      )}
      {inTrans && kind === 'flash' && <AbsoluteFill style={{background: palette.white, opacity: 1 - ease}} />}
      <PaperGrain />
      <Subtitles words={timeline.words} keywords={timeline.keywords} keywordsAlt={timeline.keywordsAlt} />
      {timeline.watermark !== false && <Watermark text={typeof timeline.watermark === 'string' ? timeline.watermark : undefined} />}
      {timeline.showSafeArea && <SafeAreaGuide />}
      {!muted && timeline.audio && <Audio src={staticFile(timeline.audio)} />}
    </AbsoluteFill>
  );
};

export const reelDefaultProps: ReelProps = {timeline: sampleTimeline};
