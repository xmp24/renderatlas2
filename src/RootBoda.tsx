import React from 'react';
import {Composition} from 'remotion';
import {BodaCO, BODA_FRAMES} from './BodaCO';
export const RootBoda: React.FC = () => (<>
  <Composition id="BodaCO" component={BodaCO} durationInFrames={BODA_FRAMES} fps={60} width={1920} height={1080} />
</>);
