import React from 'react';
import {Composition} from 'remotion';
import {FitJp2, fitFrames} from './FitJp2';
export const RootFitJp2: React.FC = () => (<><Composition id="FitJp2" component={FitJp2} durationInFrames={fitFrames(60)} fps={60} width={1920} height={1080} /></>);
