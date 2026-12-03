import React from 'react';
import {Composition} from 'remotion';
import './brand/fonts';
import {CharacterSheet} from './compositions/CharacterSheet';
import {calculateReelMetadata, Reel, reelDefaultProps} from './compositions/Reel';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="Reel" component={Reel} durationInFrames={300} fps={30} width={1080} height={1920} defaultProps={reelDefaultProps} calculateMetadata={calculateReelMetadata} />
      <Composition id="CharacterSheet" component={CharacterSheet} durationInFrames={90} fps={30} width={1920} height={1820} defaultProps={{who: 'king'}} />
    </>
  );
};
