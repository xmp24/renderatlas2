import React from 'react';
import {Composition} from 'remotion';
import {HouseVideo, HOUSE_FRAMES} from './House';
export const RootHosp: React.FC = () => (<>
  <Composition id="AsadoAR" component={HouseVideo} durationInFrames={HOUSE_FRAMES} fps={60} width={1920} height={1080} />
</>);
