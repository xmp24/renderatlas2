import React from 'react';
import {Composition} from 'remotion';
import {ZombMall, ZOMB_FRAMES} from './ZombMall';
import {ThumbA, ThumbB} from './ZThumbs';
export const RootHosp: React.FC = () => (<>
  <Composition id="ZombMall" component={ZombMall} durationInFrames={ZOMB_FRAMES} fps={60} width={1920} height={1080} />
  <Composition id="ThumbA" component={ThumbA} durationInFrames={1} fps={60} width={1920} height={1080} />
  <Composition id="ThumbB" component={ThumbB} durationInFrames={1} fps={60} width={1920} height={1080} />
</>);
