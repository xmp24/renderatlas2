import React from 'react';
import {Composition} from 'remotion';
import {Chain1, S1_DUR} from './Chain1';
import {Darts10, S10_DUR} from './Darts10';
export const Root: React.FC = () => <>
  <Composition id="S1" component={Chain1} durationInFrames={S1_DUR} fps={60} width={1080} height={1920} />
  <Composition id="S10" component={Darts10} durationInFrames={S10_DUR} fps={60} width={1080} height={1920} />
</>;
