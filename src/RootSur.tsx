import React from 'react';
import {Composition} from 'remotion';
import {PxIndia, PxIndo, pxFrames} from './SurPx';
export const RootSur: React.FC = () => (<>
  <Composition id="PxIndia" component={PxIndia} durationInFrames={pxFrames('in')} fps={60} width={1920} height={1080} />
  <Composition id="PxIndo" component={PxIndo} durationInFrames={pxFrames('id')} fps={60} width={1920} height={1080} />
</>);
