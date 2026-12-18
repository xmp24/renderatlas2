import React from 'react';
import {Composition} from 'remotion';
import {NPMain, NP_FRAMES} from './NPMain';
export const RootNP: React.FC = () => (<>
  <Composition id="NobodyPickedV3" component={NPMain} durationInFrames={NP_FRAMES} fps={60} width={1920} height={1080} />
</>);
