import React from 'react';
import {Composition} from 'remotion';
import {Video} from './Scenes';
import {ShortLP, STOTAL} from './Short';
import {TOTAL} from './lib';
export const Root: React.FC = () => <>
  <Composition id="UsaLP" component={Video} durationInFrames={TOTAL} fps={30} width={1920} height={1080} />
  <Composition id="ShortLP" component={ShortLP} durationInFrames={STOTAL} fps={30} width={1080} height={1920} />
</>;
