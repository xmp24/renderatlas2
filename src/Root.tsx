import React from 'react';
import {Composition} from 'remotion';
import {Ocean} from './Ocean';
import {T} from './data';
import {loadFonts} from './fonts';
loadFonts();
export const Root: React.FC = () => <Composition id="Ocean" component={Ocean} durationInFrames={T.total} fps={60} width={1920} height={1080} />;
