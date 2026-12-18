import React from 'react';
import {Composition} from 'remotion';
import {TeamUSA, TEAM_FRAMES} from './TeamUSA';
export const RootTeam: React.FC = () => (<>
  <Composition id="TeamUSA" component={TeamUSA} durationInFrames={TEAM_FRAMES} fps={60} width={1920} height={1080} />
</>);
