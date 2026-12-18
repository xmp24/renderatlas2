import React from 'react';
import {Composition} from 'remotion';
import {UsaBR, usbrFrames} from './UsaBR';
export const RootUsaBR: React.FC = () => (<>
  <Composition id="UsaBR" component={UsaBR} durationInFrames={usbrFrames(60)} fps={60} width={1920} height={1080} />
  <Composition id="UsaBR30" component={UsaBR} durationInFrames={usbrFrames(30)} fps={30} width={1920} height={1080} />
  <Composition id="UsaBRClean" component={UsaBR} durationInFrames={usbrFrames(30)} fps={30} width={1920} height={1080} defaultProps={{clean: true}} />
</>);
