import React from 'react';
import {Composition} from 'remotion';
import {WedIN, WED_FRAMES} from './WedMain';
import {CFG} from './WedCore';
const WedClean: React.FC = () => { CFG.clean = true; return <WedIN />; };
export const RootWed: React.FC = () => (<>
  <Composition id="BaliID" component={WedIN} durationInFrames={WED_FRAMES} fps={60} width={1920} height={1080} />
  <Composition id="BaliClean" component={WedClean} durationInFrames={WED_FRAMES} fps={60} width={1920} height={1080} />
</>);
