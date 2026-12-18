import React from 'react';
import {Composition} from 'remotion';
import {BodaV2, BodaClean, BODA_FRAMES} from './BodaV2';
export const RootBoda: React.FC = () => (<>
  <Composition id="BodaCO" component={BodaV2} durationInFrames={BODA_FRAMES} fps={60} width={1920} height={1080} />
  <Composition id="BodaClean" component={BodaClean} durationInFrames={BODA_FRAMES} fps={60} width={1920} height={1080} />
</>);
