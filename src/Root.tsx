import React from 'react';
import {Composition, Sequence, useCurrentFrame, AbsoluteFill} from 'remotion';
import '@fontsource/luckiest-guy';
import '@fontsource/rubik/900.css';
import {Story, Spec} from './Story';
import {SPECS} from './specs';
const FPS = 30, SLOT = 930;
const Uno: React.FC<{S: Spec}> = ({S}) => {const f = useCurrentFrame(); return <Story S={S} t={Math.min(f, Math.ceil(S.dur * FPS) - 1) / FPS} />;};
const Todos: React.FC<{ids: string[]}> = ({ids}) => <AbsoluteFill>{ids.map((id, i) => <Sequence key={id} from={i * SLOT} durationInFrames={SLOT}><Uno S={SPECS[id]} /></Sequence>)}</AbsoluteFill>;
const ORDEN = Object.keys(SPECS).sort();
export const Root: React.FC = () => <>
  {ORDEN.map((id) => <Composition key={id} id={'S' + id} component={Uno} defaultProps={{S: SPECS[id]}} durationInFrames={Math.ceil(SPECS[id].dur * FPS)} fps={FPS} width={1080} height={1920} />)}
  <Composition id="All" component={Todos} defaultProps={{ids: ORDEN}} durationInFrames={Math.max(1, ORDEN.length) * SLOT} fps={FPS} width={1080} height={1920} />
</>;
