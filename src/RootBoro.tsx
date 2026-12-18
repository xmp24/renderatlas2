import React from 'react';
import {Composition} from 'remotion';
import {BoroID, BORO_FRAMES} from './BoroMain';
import {CFG} from './BoroCore';
const BoroClean: React.FC = () => { CFG.clean = true; return <BoroID />; };
export const RootBoro: React.FC = () => (<>
  <Composition id="BoroID" component={BoroID} durationInFrames={BORO_FRAMES} fps={60} width={1920} height={1080} />
  <Composition id="BoroClean" component={BoroClean} durationInFrames={BORO_FRAMES} fps={60} width={1920} height={1080} />
</>);
