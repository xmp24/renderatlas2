import React from 'react';
import {Composition} from 'remotion';
import {BdayIndonesia, BDAY_FRAMES} from './BdayIndonesia';
export const RootBday: React.FC = () => (<>
  <Composition id="BdayIndonesia" component={BdayIndonesia} durationInFrames={BDAY_FRAMES} fps={60} width={1920} height={1080} />
</>);
