import React from 'react';
import {Composition} from 'remotion';
import {NYMain, NY_FRAMES} from './NYMain';
export const RootNY: React.FC = () => (<>
  <Composition id="NewYearIDIN" component={NYMain} durationInFrames={NY_FRAMES} fps={60} width={1920} height={1080} />
  <Composition id="NYThumb" component={NYMain} durationInFrames={NY_FRAMES} fps={60} width={1920} height={1080} defaultProps={{clean: true}} />
</>);
