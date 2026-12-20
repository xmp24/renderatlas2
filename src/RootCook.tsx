import React from 'react';
import {Composition} from 'remotion';
import {CookVideo} from './Cook';
import TK from './tl_cooking2.json';
export const RootCook: React.FC = () => <Composition id="Cooking2" component={CookVideo} defaultProps={{tl: TK}} durationInFrames={TK.total} fps={60} width={1920} height={1080} />;
