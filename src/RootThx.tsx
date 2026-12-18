import React from 'react';
import {Composition} from 'remotion';
import {ThxUSA, THX_FRAMES} from './ThxUSA';
import {ThxThumb} from './ThxThumb';
import {useCurrentFrame} from 'remotion';
const ThxThumbs: React.FC = () => { const f = useCurrentFrame(); return <ThxThumb v={f + 1} />; };
export const RootThx: React.FC = () => (<>
  <Composition id="ThxUSA" component={ThxUSA} durationInFrames={THX_FRAMES} fps={60} width={1920} height={1080} />
  <Composition id="ThxThumb" component={ThxThumb as any} durationInFrames={1} fps={60} width={1920} height={1080} defaultProps={{v: 1}} />
  <Composition id="ThxThumbs" component={ThxThumbs} durationInFrames={3} fps={60} width={1920} height={1080} />
</>);
