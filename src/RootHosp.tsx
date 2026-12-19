import React from 'react';
import {Composition} from 'remotion';
import {ZombMall, ZOMB_FRAMES} from './ZombMall';
export const RootHosp: React.FC = () => (<>
  <Composition id="ZombMall" component={ZombMall} durationInFrames={ZOMB_FRAMES} fps={60} width={1920} height={1080} />
</>);
