import React from 'react';
import {Composition} from 'remotion';
import {SurIndia, SurIndo, SurThumb, surFrames} from './Sur';
export const RootSur: React.FC = () => (<>
  <Composition id="SurIndia" component={SurIndia} durationInFrames={surFrames('in')} fps={60} width={1920} height={1080} />
  <Composition id="SurIndo" component={SurIndo} durationInFrames={surFrames('id')} fps={60} width={1920} height={1080} />
  <Composition id="SurThumb" component={SurThumb as any} durationInFrames={1} fps={60} width={1920} height={1080} defaultProps={{k: 'in', t: 100, cx: 1370, cy: 480, z: 5, eye: 1.6, face: 60}} />
</>);
