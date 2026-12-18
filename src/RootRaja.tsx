import React from 'react';
import {Composition} from 'remotion';
import {WedIN, WED_FRAMES} from './RajaMain';
import {CFG} from './RajaCore';
const WedClean: React.FC = () => { CFG.clean = true; return <WedIN />; };
export const RootWed: React.FC = () => (<>
  <Composition id="RajaID" component={WedIN} durationInFrames={WED_FRAMES} fps={60} width={1920} height={1080} />
  <Composition id="RajaClean" component={WedClean} durationInFrames={WED_FRAMES} fps={60} width={1920} height={1080} />
</>);
