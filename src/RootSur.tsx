import React from 'react';
import {Composition} from 'remotion';
import {SurIndia, SurIndo, surFrames} from './Sur';
export const RootSur: React.FC = () => (<>
  <Composition id="SurIndia" component={SurIndia} durationInFrames={surFrames('in')} fps={60} width={1920} height={1080} />
  <Composition id="SurIndo" component={SurIndo} durationInFrames={surFrames('id')} fps={60} width={1920} height={1080} />
</>);
