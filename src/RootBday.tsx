import React from 'react';
import {Composition} from 'remotion';
import {BdayMexico, BDAY_FRAMES} from './BdayMexico';
export const RootBday: React.FC = () => (<>
  <Composition id="BdayMexico" component={BdayMexico} durationInFrames={BDAY_FRAMES} fps={60} width={1920} height={1080} />
</>);
