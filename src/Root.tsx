import React from 'react';
import {Composition} from 'remotion';
import {Video} from './Scenes';
import {TOTAL} from './lib';
export const Root: React.FC = () => <Composition id="UsaLP" component={Video} durationInFrames={TOTAL} fps={30} width={1920} height={1080} />;
