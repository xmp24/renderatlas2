// thumbnails (approved template: bold 3D text white + yellow-orange, big crying ball on the right)
import React from 'react';
import {AbsoluteFill, staticFile, delayRender, continueRender} from 'remotion';
import {Ball} from './ThxChars';
import {SCENES} from './ThxCore';
import {Room} from './ThxRoom';
const fh = delayRender('thumb-fonts');
new FontFace('Lilita', `url(${staticFile('lilita.woff2')})`).load().then((f) => { document.fonts.add(f); continueRender(fh); }).catch(() => continueRender(fh));
const INK = '#1b1430';
const T3: React.FC<{children: any; size: number; grad?: boolean; rot?: number}> = ({children, size, grad, rot = -3}) => <div style={{position: 'relative', fontFamily: 'Lilita', fontSize: size, lineHeight: 0.95, transform: `rotate(${rot}deg)`, letterSpacing: 1}}>
  <div style={{position: 'absolute', left: 0, top: size * 0.07, color: INK, WebkitTextStroke: `${size * 0.16}px ${INK}`}}>{children}</div>
  <div style={{position: 'relative', WebkitTextStroke: `${size * 0.1}px ${INK}`, color: 'transparent'}}>{children}</div>
  <div style={{position: 'absolute', left: 0, top: 0, background: grad ? 'linear-gradient(180deg,#fff27a 0%,#ffc21a 45%,#ff8a00 100%)' : 'linear-gradient(180deg,#ffffff 60%,#dfe6f0 100%)', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent'}}>{children}</div>
</div>;
const B: React.FC<{c: string; x: number; y: number; r: number; e: any; acc?: string[]; rot?: number; look?: number}> = ({c, x, y, r, e, acc = [], rot = 0, look = 0}) => <div style={{position: 'absolute', left: x - r * 2.2, top: y - r * 2.2, width: r * 4.4, height: r * 4.4, filter: 'drop-shadow(0 12px 18px rgba(0,0,0,.45))'}}><Ball c={c} r={r} e={e} t={30} look={look} acc={acc} rot={rot} blinkSeed={3} /></div>;
export const ThxThumb: React.FC<{v: number}> = ({v}) => {
  const sc = SCENES.find((s) => s.type === 'room' && s.p.tod === (v === 3 ? 'lonely' : 'eve') && !s.p.cold) || SCENES[3];
  return <AbsoluteFill style={{overflow: 'hidden', background: '#2a1206'}}>
    <AbsoluteFill style={{transform: 'scale(1.15)', filter: 'blur(5px) saturate(1.2) brightness(.85)'}}><Room s={sc} f={sc.start + 160} /></AbsoluteFill>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 75% 60%, rgba(255,180,90,.25), rgba(20,6,0,.55) 75%)'}} />
    <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(20,6,0,.55) 0%, rgba(20,6,0,0) 55%)'}} />
    {v === 1 && <>
      <div style={{position: 'absolute', left: 60, top: 40}}><T3 size={128}>NOBODY CAME TO</T3></div>
      <div style={{position: 'absolute', left: 60, top: 185}}><T3 size={150} grad rot={-4}>THANKSGIVING?!</T3></div>
      <B c="US" x={1520} y={760} r={330} e="cry" acc={['pilgrimhat']} rot={-6} look={-0.4} />
      <div style={{position: 'absolute', left: 210, top: 640, fontSize: 260, transform: 'rotate(-8deg)', filter: 'drop-shadow(0 10px 10px rgba(0,0,0,.5))'}}>🦃</div>
      <B c="NL" x={760} y={850} r={140} e="happy" acc={['tulip']} rot={8} look={1} />
    </>}
    {v === 2 && <>
      <div style={{position: 'absolute', left: 60, top: 40}}><T3 size={140}>NOBODY CAME...</T3></div>
      <div style={{position: 'absolute', left: 80, top: 210}}><T3 size={190} grad rot={-4}>EXCEPT ONE</T3></div>
      <B c="US" x={1500} y={740} r={330} e="cry" acc={['pilgrimhat']} rot={-4} look={-0.6} />
      <B c="NL" x={560} y={800} r={190} e="happy" acc={['hood', 'drops']} rot={6} look={1} />
      <div style={{position: 'absolute', left: 760, top: 610, fontSize: 200, transform: 'rotate(14deg)', filter: 'drop-shadow(0 10px 10px rgba(0,0,0,.5))'}}>💐</div>
    </>}
    {v === 3 && <>
      <div style={{position: 'absolute', left: 60, top: 50}}><T3 size={150}>195 INVITED</T3></div>
      <div style={{position: 'absolute', left: 70, top: 240}}><T3 size={200} grad rot={-4}>0 CAME?!</T3></div>
      <B c="US" x={1480} y={740} r={350} e="cry" acc={['pilgrimhat']} rot={-8} look={-0.3} />
      <div style={{position: 'absolute', left: 170, top: 640, fontSize: 280, transform: 'rotate(-6deg)', filter: 'drop-shadow(0 10px 10px rgba(0,0,0,.5))'}}>🦃</div>
    </>}
  </AbsoluteFill>;
};
