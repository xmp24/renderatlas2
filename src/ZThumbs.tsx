import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {CB, ZB} from './ZombMall';
export const ThumbA: React.FC = () => <AbsoluteFill style={{background: '#000'}}>
  <Img src={staticFile('bg/thumb_a.jpg')} style={{position: 'absolute', width: 1920, height: 1080, filter: 'brightness(1.05) saturate(1.2)'}} />
  {[0, 1, 2, 3, 4, 5].map((i) => <ZB key={i} x={1260 + (i % 3) * 210} y={700 + Math.floor(i / 3) * 170} r={95 + (i % 2) * 20} f={i * 37} seed={i + 3} face={-1} />)}
  <CB a={{c: 'CA', x: 1180, y: 860, r: 150, e: 'zombie', face: -1, z: 1, acc: ['beanie']}} f={11} />
  <CB a={{c: 'US', x: 330, y: 820, r: 190, e: 'shock', look: 1, acc: ['helmet']}} f={5} />
  <CB a={{c: 'JP', x: 760, y: 870, r: 165, e: 'scared', look: 1, acc: ['headband']}} f={23} />
  <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 55%, rgba(0,0,0,.55) 100%)'}} />
</AbsoluteFill>;
export const ThumbB: React.FC = () => <AbsoluteFill style={{background: '#000'}}>
  <Img src={staticFile('bg/thumb_b.jpg')} style={{position: 'absolute', width: 1920, height: 1080, filter: 'saturate(1.15)'}} />
  {[0, 1, 2, 3].map((i) => <ZB key={i} x={1180 + i * 190} y={760 + (i % 2) * 120} r={100 + (i % 2) * 18} f={i * 41} seed={i + 9} face={-1} />)}
  <CB a={{c: 'FR', x: 1500, y: 930, r: 140, e: 'zombie', face: -1, z: 1, acc: ['beret']}} f={7} />
  <CB a={{c: 'AU', x: 420, y: 850, r: 200, e: 'smug', look: 1, acc: ['akubra']}} f={3} />
  <CB a={{c: 'ES', x: 860, y: 900, r: 150, e: 'shock', look: 1, acc: []}} f={19} />
  <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 55%, rgba(0,0,0,.5) 100%)'}} />
</AbsoluteFill>;
