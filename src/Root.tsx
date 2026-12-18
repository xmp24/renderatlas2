import React from 'react';
import {Composition} from 'remotion';
import {Main, FRAMES} from './Main';
import {Thumb} from './Thumb';
export const Root: React.FC = () => (<>
  <Composition id="Main" component={Main} durationInFrames={FRAMES} fps={60} width={1920} height={1080} />
  <Composition id="Thumb" component={Thumb as any} durationInFrames={1} fps={60} width={1920} height={1080} defaultProps={{v: 1}} />
</>);
