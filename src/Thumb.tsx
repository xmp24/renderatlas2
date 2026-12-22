import React from 'react';
import {T, Char, Cup, FONTS, W, H, Rain, Confetti} from './core';
import {StadiumBG, LockerBG} from './scenes';
import {Room} from './room';
const Txt: React.FC<{a: string; b: string; top?: number}> = ({a, b, top = 50}) => <div style={{position: 'absolute', left: 60, top, zIndex: 30, fontFamily: 'Lilita', lineHeight: '0.98', textTransform: 'uppercase'}}>
  <div style={{fontSize: 118, color: '#fff', WebkitTextStroke: '10px #000', paintOrder: 'stroke fill', textShadow: '0 10px 0 #000'}}>{a}</div>
  <div style={{fontSize: 128, color: '#ffd200', WebkitTextStroke: '12px #000', paintOrder: 'stroke fill', textShadow: '0 12px 0 #000'}}>{b}</div>
</div>;
const Q: React.FC = () => <div style={{position: 'absolute', left: 60, bottom: 50, width: 190, height: 190, borderRadius: 95, background: 'radial-gradient(circle at 40% 35%, #3a3550, #0d0b18)', border: '10px solid #ffd200', zIndex: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Lilita', fontSize: 128, color: '#ffd200', boxShadow: '0 0 40px rgba(255,210,0,.6)'}}>?</div>;
const roomCtx = (p: any) => ({f: 600, lf: 600, dur: 1000, shot: {s: 0, e: 1000, i: 1}, p, lines: [], beats: []} as any);
export const Thumb: React.FC<{v: number}> = ({v}) => {
  let bg: React.ReactNode, extra: React.ReactNode = null;
  if (v === 1) bg = <div style={{position: 'absolute', inset: 0, transform: 'scale(1.15)', transformOrigin: '50% 70%'}}><StadiumBG f={30} /></div>;
  if (v === 2) bg = <div style={{position: 'absolute', inset: 0}}><Room ctx={roomCtx({tod: 'night', candles: 1, cam: 'chairs', noES: 1})} /></div>;
  if (v === 3) { bg = <div style={{position: 'absolute', inset: 0}}><Room ctx={roomCtx({tod: 'late', candles: 0, cam: 'wide', door: 1, removed: [], noES: 1})} /></div>;
    extra = <><div style={{position: 'absolute', left: 1640, top: 236, width: 240, height: 510, background: 'radial-gradient(ellipse at 50% 60%, rgba(160,190,255,.45), rgba(20,20,60,.0) 70%)', zIndex: 4}} /><Char c="HOOD" x={1760} y={640} r={110} f={50} still /></>; }
  return <div style={{width: W, height: H, position: 'relative', overflow: 'hidden', background: '#000'}}>
    <style>{FONTS}</style>
    {bg}
    {v === 3 && <Rain f={20} n={80} op={0.3} />}
    {v === 1 && <Confetti f={200} n={70} />}
    <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 75% 60%, transparent 35%, rgba(0,0,0,.45) 100%)', zIndex: 2}} /><div style={{position: 'absolute', left: 0, top: 0, width: W, height: 330, background: 'linear-gradient(rgba(0,0,0,.55), transparent)', zIndex: 3}} />
    {extra}
    <div style={{position: 'absolute', inset: 0, zIndex: 10}}><Char c="ES" x={v === 3 ? 1220 : 1470} y={700} r={330} f={0} e="cry" still cup={v === 3 ? 'l' : 'l'} look={v === 3 ? 1 : -0.3} lookY={-0.2} /></div>
    {v === 1 && <Txt a="Nadie me felicitó…" b="¡¿por ganar el Mundial?!" />}
    {v === 2 && <Txt a="Campeón del mundo…" b="¡¿y 8 sillas vacías?!" />}
    {v === 3 && <Txt a="Nadie vino…" b="¡¿excepto uno?!" />}
    <Q />
  </div>;
};
