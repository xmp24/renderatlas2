import React from 'react';
import {Composition} from 'remotion';
import {Main, FRAMES} from './Main';
export const Root: React.FC = () => (<>
  <Composition id="Main" component={Main} durationInFrames={FRAMES} fps={60} width={1920} height={1080} />
</>);
