import React from 'react';
import {Composition} from 'remotion';
import {Walk, walkFrames} from './Walk';
export const RootWalk: React.FC = () => (<>
  <Composition id="Walk" component={Walk} durationInFrames={walkFrames()} fps={60} width={1920} height={1080} />
</>);
