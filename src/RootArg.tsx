import React from 'react';
import {Composition} from 'remotion';
import {ArgMain, ARG_FRAMES} from './ArgMain';
import {CFG} from './ArgCore';
const ArgClean: React.FC = () => { CFG.clean = true; return <ArgMain />; };
export const RootArg: React.FC = () => (<>
  <Composition id="ArgTeam" component={ArgMain} durationInFrames={ARG_FRAMES} fps={60} width={1920} height={1080} />
  <Composition id="ArgClean" component={ArgClean} durationInFrames={ARG_FRAMES} fps={60} width={1920} height={1080} />
</>);
