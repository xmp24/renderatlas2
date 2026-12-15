import React from 'react';
import {Composition} from 'remotion';
import {WhoXmas, whoXmasFrames} from './WhoXmas';
export const RootWhoXmas: React.FC = () => (<><Composition id="WhoXmas" component={WhoXmas} durationInFrames={whoXmasFrames()} fps={60} width={1920} height={1080} /></>);
