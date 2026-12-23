import React from 'react';
import {Composition} from 'remotion';
import {AsadoAR, ASADO_FRAMES} from './HospIndonesia';
export const RootHosp: React.FC = () => (<>
  <Composition id="AsadoAR" component={AsadoAR} durationInFrames={ASADO_FRAMES} fps={60} width={1920} height={1080} />
</>);
