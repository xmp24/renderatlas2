import React from 'react';
import {Composition} from 'remotion';
import {Ocean} from './Ocean';
import {Thumbs} from './Thumbs';
import {T} from './data';
import {loadFonts} from './fonts';
loadFonts();
export const Root: React.FC = () => <><Composition id="Thumbs" component={Thumbs} durationInFrames={3} fps={60} width={1920} height={1080} /><Composition id="Ocean" component={Ocean} durationInFrames={T.total} fps={60} width={1920} height={1080} /></>;
