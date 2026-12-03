import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {Pawn} from '../components/Pawn';
import {fonts, palette} from '../brand/theme';
import type {CharacterSpec, Expression, Pose} from '../lib/types';
import {sampleCast} from '../lib/sampleCast';

const EXPRESSIONS: Expression[] = ['neutral', 'happy', 'smug', 'angry', 'scared', 'shocked', 'sad', 'determined', 'sly'];
const POSES: Pose[] = ['idle', 'point', 'arms-up', 'arms-crossed', 'wave', 'hold', 'facepalm', 'shrug'];

/**
 * Reference sheet for one character: turnaround, every expression, every pose.
 * Render with: npx remotion still src/index.ts CharacterSheet out/sheet.png --props='{"who":"king"}'
 */
export const CharacterSheet: React.FC<{who?: string; spec?: CharacterSpec}> = ({who = 'king', spec}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spec ?? sampleCast[who];
  const t = frame / fps;
  return (
    <AbsoluteFill style={{background: palette.paper, padding: 40, fontFamily: fonts.title, color: palette.ink}}>
      <div style={{fontSize: 64}}>{s.name}</div>
      <div style={{fontFamily: fonts.typewriter, fontSize: 30, opacity: 0.8}}>{s.role ?? 'CHARACTER'} · reference sheet</div>
      <div style={{display: 'flex', gap: 30, marginTop: 30, alignItems: 'flex-end'}}>
        <Pawn spec={s} t={t} size={420} facing="right" seed={1} />
        <Pawn spec={s} t={t} size={420} facing="left" seed={2} />
        <div style={{fontFamily: fonts.body, fontSize: 22, lineHeight: 1.6}}>
          {Object.entries(s)
            .filter(([k]) => k !== 'name' && k !== 'role')
            .map(([k, v]) => (
              <div key={k} style={{display: 'flex', gap: 10, alignItems: 'center'}}>
                <b>{k}</b>
                {typeof v === 'string' && v.startsWith('#') && <span style={{width: 22, height: 22, background: v, border: `3px solid ${palette.ink}`, display: 'inline-block'}} />}
                <span>{String(v)}</span>
              </div>
            ))}
        </div>
      </div>
      <div style={{fontSize: 36, marginTop: 30}}>Expressions</div>
      <div style={{display: 'flex', flexWrap: 'wrap', gap: 6}}>
        {EXPRESSIONS.map((e, i) => (
          <div key={e} style={{textAlign: 'center', width: 190}}>
            <Pawn spec={s} t={t} size={230} expression={e} seed={i + 3} />
            <div style={{fontFamily: fonts.typewriter, fontSize: 22}}>{e}</div>
          </div>
        ))}
      </div>
      <div style={{fontSize: 36, marginTop: 20}}>Poses</div>
      <div style={{display: 'flex', flexWrap: 'wrap', gap: 6}}>
        {POSES.map((p, i) => (
          <div key={p} style={{textAlign: 'center', width: 230}}>
            <Pawn spec={s} t={t} size={230} pose={p} seed={i + 20} />
            <div style={{fontFamily: fonts.typewriter, fontSize: 22}}>{p}</div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
