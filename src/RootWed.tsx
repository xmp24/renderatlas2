import React from 'react';
import {Composition} from 'remotion';
import {WedIN, WED_FRAMES} from './WedMain';
export const RootWed: React.FC = () => (<>
  <Composition id="WedIN" component={WedIN} durationInFrames={WED_FRAMES} fps={60} width={1920} height={1080} />
</>);
