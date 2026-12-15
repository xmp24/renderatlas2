import React from 'react';
import {Composition} from 'remotion';
import {FitOcean, fitFrames} from './FitOcean';
export const RootFitOcean: React.FC = () => (<><Composition id="FitOcean" component={FitOcean} durationInFrames={fitFrames(60)} fps={60} width={1920} height={1080} /></>);
