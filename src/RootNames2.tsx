import React from 'react';
import {Composition} from 'remotion';
import {Names2, names2Frames} from './Names2';
export const RootNames2: React.FC = () => (<>
  <Composition id="Names2" component={Names2} durationInFrames={names2Frames()} fps={60} width={1920} height={1080} />
</>);
