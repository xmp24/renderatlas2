import React from 'react';
import {Composition} from 'remotion';
import {HospIndonesia, HOSP_FRAMES} from './HospIndonesia';
export const RootHosp: React.FC = () => (<>
  <Composition id="HospIndonesia" component={HospIndonesia} durationInFrames={HOSP_FRAMES} fps={60} width={1920} height={1080} />
</>);
