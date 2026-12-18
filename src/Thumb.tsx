import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {Ball, INK} from './NYChars';
const V = [
  {plate: 'ar_terrace', l1: 'NOBODY CAME', l2: 'EXCEPT ONE?!', acc: ['partyhat'], filt: 'brightness(0.8) saturate(1.15)'},
  {plate: 'ar_patio', l1: 'NEW YEAR', l2: 'ALONE?!', acc: ['partyhat'], filt: 'brightness(0.62) saturate(1.1)'},
  {plate: 'ar_terrace', l1: 'NOBODY CELEBRATED', l2: 'WITH USA?!', acc: ['partyhat'], filt: 'brightness(0.9) saturate(1.15)'},
];
export const ThumbArt: React.FC<{v: number}> = ({v}) => {
  const c = V[v];
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    <Img src={staticFile(`bg/${c.plate}.jpg`)} style={{position: 'absolute', inset: 0, width: 1920, height: 1080, filter: c.filt, transform: 'scale(1.06)'}} />
    <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(circle at 25% 75%, rgba(255,214,120,.45), rgba(0,0,0,0) 30%), linear-gradient(90deg, rgba(0,0,0,.35), rgba(0,0,0,0) 55%)'}} />
    {/* mystery guest silhouette */}
    <div style={{position: 'absolute', left: 250, top: 560}}>
      <svg width={420} height={420} viewBox="-210 -210 420 420" style={{overflow: 'visible'}}>
        <ellipse cx={0} cy={190} rx={150} ry={26} fill="rgba(0,0,0,.45)" />
        <circle r={150} fill="#141019" stroke="#ffd98a" strokeWidth={6} />
        <text x={0} y={40} textAnchor="middle" fontFamily="Lilita" fontSize={190} fill="#ffd166" stroke={INK} strokeWidth={10} paintOrder="stroke">?</text>
      </svg>
    </div>
    {/* crying USA */}
    <div style={{position: 'absolute', left: 1440 - 836, top: 670 - 836}}>
      <Ball c="AR" r={380} e="cry" t={40} look={-0.3} lookY={0} acc={c.acc} />
    </div>
    {/* tears puddle */}
    <svg style={{position: 'absolute', left: 1140, top: 1030}} width={600} height={80}><ellipse cx={300} cy={40} rx={260} ry={26} fill="#9fd8ff" stroke={INK} strokeWidth={6} opacity={0.9} /></svg>
    <div style={{position: 'absolute', left: 50, top: 40, transform: 'rotate(-3deg)', fontFamily: 'Lilita', lineHeight: 0.98, WebkitTextStroke: `14px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 12px 0 ${INK}`}}>
      <div style={{fontSize: c.l1.length > 12 ? 128 : 170, color: '#fff'}}>{c.l1}</div>
      <div style={{fontSize: 170, color: '#ffd400'}}>{c.l2}</div>
    </div>
  </AbsoluteFill>;
};
