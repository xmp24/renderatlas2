import React from 'react';
import {Composition} from 'remotion';
import {Mundial, MUNDIAL_FRAMES} from './Mundial';
export const RootHosp: React.FC = () => (<>
  <Composition id="Mundial" component={Mundial} durationInFrames={MUNDIAL_FRAMES} fps={60} width={1920} height={1080} />
</>);
