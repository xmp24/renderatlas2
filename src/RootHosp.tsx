import React from 'react';
import {Composition} from 'remotion';
import {HouseVideo, HOUSE_FRAMES, HouseThumb} from './House';
export const RootHosp: React.FC = () => (<>
  <Composition id="AsadoAR" component={HouseVideo} durationInFrames={HOUSE_FRAMES} fps={60} width={1920} height={1080} />
  <Composition id="Thumb" component={HouseThumb} durationInFrames={2} fps={60} width={1920} height={1080} />
</>);
