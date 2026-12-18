import React from 'react';
import {Composition} from 'remotion';
import {NYMain, NY_FRAMES} from './NYMain';
import {ThumbArt} from './Thumb';
export const RootNY: React.FC = () => (<>
  <Composition id="NewYearAR" component={NYMain} durationInFrames={NY_FRAMES} fps={60} width={1920} height={1080} />
  <Composition id="NYThumb" component={NYMain} durationInFrames={NY_FRAMES} fps={60} width={1920} height={1080} defaultProps={{clean: true}} />
  {[0, 1, 2].map((v) => <Composition key={v} id={`ThumbArt${v}`} component={ThumbArt} durationInFrames={1} fps={60} width={1920} height={1080} defaultProps={{v}} />)}
</>);
