// Short 10 — "Throw 100 darts at a spinning globe: how many hit the USA?" (real simulation, seed 0)
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {W, H, FPS, cl, mez, s5, back, pulse, fmt, rnd, Fonts, Space, Globe, useTex, Ball, talkAmp, Subs, Title, Pow, Panel, Flag, L, TL, INK, orth} from './common';
import tlj from './s10_tl.json';
const tl = tlj as unknown as TL & {darts: {k: number; t: number; lat: number; lon: number; c: string}[]; spin: [number, number][]};
export const S10_DUR = Math.ceil(tl.total * FPS);
const FLY = 0.32, LAT0 = 4;
const NAMES: Record<string, string> = {sea: 'OCEAN', ru: 'RUSSIA', us: 'USA', br: 'BRAZIL', ca: 'CANADA', tr: 'TURKEY', eg: 'EGYPT', mr: 'MAURITANIA'};
// smooth monotone interpolation of the spin keyframes
const spinAt = (t: number) => {
  const K = tl.spin; if (t <= K[0][0]) return K[0][1];
  for (let i = 1; i < K.length; i++) if (t <= K[i][0]) {const [ta, a] = K[i - 1], [tb, b] = K[i], u = (t - ta) / Math.max(1e-3, tb - ta); return mez(a, b, u * u * (3 - 2 * u) * 0.5 + u * 0.5);}
  return K[K.length - 1][1];
};

export const Darts10: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS, ok = useTex();
  const d2 = L(tl, 'd2'), d7 = L(tl, 'd7'), d9 = L(tl, 'd9'), d12 = L(tl, 'd12'), d13 = L(tl, 'd13'), d14 = L(tl, 'd14'), q1 = L(tl, 'q1');
  const usD = tl.darts.find((d) => d.c === 'us')!;
  const lon0 = spinAt(t);
  // camera: gentle breathing zoom, a push-in on the USA hit, pull-back for the results
  const push = s5((t - (usD.t - 0.6)) / 0.5) * (1 - s5((t - (d13.s - 0.1)) / 0.6));
  const shake = (pulse(t, usD.t, 0.45) * 16 + pulse(t, tl.darts[0].t, 0.3) * 8) * Math.sin(t * 80);
  const R = mez(400 + Math.sin(t * 0.9) * 12, 560, push), cx = W / 2 + shake, cy = mez(1000, 1060, push) + Math.cos(t * 0.7) * 10;
  const P = (lat: number, lon: number) => {const o = orth(lon, lat, lon0, LAT0); return {x: cx + o.x * R, y: cy + o.y * R, z: o.z};};
  // counts so far
  const landed = tl.darts.filter((d) => d.t <= t);
  const n = landed.length, cnt = (c: string) => landed.filter((d) => d.c === c).length;
  const last = landed[landed.length - 1];
  // dart sprites
  const darts: React.ReactNode[] = [];
  for (const d of tl.darts) {
    const fl = d.k === 1 ? d.t : FLY, u = (t - (d.t - fl)) / fl; if (u < 0) continue;
    const p = P(d.lat, d.lon);
    if (u < 1) { // flying in from the top right, shrinking
      const e = u * u, sx = mez(W + 160, p.x, e), sy = mez(-200, p.y, e), sc = mez(3.2, 1, e);
      darts.push(<g key={d.k} transform={`translate(${sx},${sy}) scale(${sc}) rotate(35)`}><Dart /></g>);
    } else if (p.z > 0.02) {
      const pop = back((t - d.t) / 0.18), sea = d.c === 'sea', a = cl(p.z * 4);
      darts.push(<g key={d.k} transform={`translate(${p.x},${p.y})`} opacity={a}>
        {sea ? <ellipse rx={20 * pop} ry={9 * pop} fill="none" stroke="#dff4ff" strokeWidth={4} opacity={cl(1 - (t - d.t) / 1.2)} /> : <circle r={18 * pop} fill="none" stroke="#ffe23a" strokeWidth={5} opacity={cl(1 - (t - d.t) / 1.2)} />}
        <g transform={`scale(${0.55 * cl(pop)}) rotate(35)`}><Dart stuck /></g>
      </g>);
    }
  }
  // hit labels for the first darts and the special ones
  const labels = tl.darts.filter((d) => (d.k <= 5 || d.c === 'us' || d.c === 'mr') && t >= d.t && t < d.t + 1.1).map((d) => {
    const p = P(d.lat, d.lon), u = t - d.t, sea = d.c === 'sea';
    return <div key={`l${d.k}`} style={{position: 'absolute', left: p.x, top: p.y - 70 - u * 40, transform: `translate(-50%,-50%) scale(${back(u / 0.2)})`, opacity: cl((1.1 - u) / 0.3), fontFamily: 'Luckiest', fontSize: sea ? 64 : 80, color: sea ? '#bfe9ff' : '#ffe23a', WebkitTextStroke: '11px #0b0f24', paintOrder: 'stroke fill', whiteSpace: 'nowrap'}}>{sea ? 'SPLASH!' : NAMES[d.c] + '!'}</div>;
  });
  // characters
  const usHit = t >= usD.t;
  const usE = usHit ? 'laugh' : t > L(tl, 'd11').s ? 'cry' : t > L(tl, 'd8').s ? 'angry' : 'happy';
  const ruE = t >= d7.s - 0.3 ? 'laugh' : 'smug';
  const usJ = usHit ? Math.abs(Math.sin((t - usD.t) * 9)) * 40 * Math.exp(-(t - usD.t) * 0.8) : Math.abs(Math.sin(t * 6)) * 8;
  const ruJ = t > d7.s - 0.3 && t < d7.e + 0.3 ? Math.abs(Math.sin(t * 10)) * 30 : Math.abs(Math.sin(t * 5 + 1)) * 6;
  const flurry = t > d9.s && t < d12.s + 0.2;
  // HUD
  const row = (c: string, v: number, hi: boolean) => <div style={{display: 'flex', alignItems: 'center', gap: 12, fontSize: 46, color: hi ? '#ffe23a' : '#fff', transform: hi ? `scale(${1 + 0.15 * pulse(t, last?.t ?? 0, 0.3)})` : undefined}}>
    {c === 'sea' ? <span style={{fontSize: 46}}>🌊</span> : <Flag c={c} h={40} />}<span style={{flex: 1}}>{NAMES[c]}</span><span>{v}</span></div>;
  return <AbsoluteFill style={{background: '#02040f', overflow: 'hidden'}}>
    <Fonts />
    <Space t={t} dx={lon0 * 3} />
    <Globe cx={cx} cy={cy} R={R} lon={lon0} lat={LAT0} ok={ok} />
    <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>{darts}</svg>
    {flurry && Array.from({length: 10}, (_, i) => {const ph = (t * 3 + rnd(i)) % 1; return <div key={i} style={{position: 'absolute', left: W - ph * 700, top: -100 + ph * 700 + rnd(i * 2) * 300, width: 160, height: 6, background: '#fff', opacity: 0.35 * (1 - ph), transform: "rotate(35deg)", borderRadius: 3}} />;})}
    {labels}
    <div style={{position: 'absolute', left: 120, top: 1290 - usJ}}><Ball c="us" r={80} e={usE as any} t={t} look={0.6} talk={talkAmp(tl, 'us', t)} /></div>
    <div style={{position: 'absolute', left: W - 120, top: 1290 - ruJ}}><Ball c="ru" r={74} e={ruE as any} t={t} look={-0.6} talk={talkAmp(tl, 'ru', t)} /></div>
    <Title t={t} out={d2.e} lines={tl.title as string[]} hi="DARTS" />
    <Panel t={t} t0={d2.e - 0.05}>
      <div style={{display: 'flex', alignItems: 'baseline', justifyContent: 'space-between'}}>
        <div style={{fontSize: 34, color: '#9fb3e8'}}>DARTS THROWN</div>
        <div style={{fontSize: 74, lineHeight: 1}}>{n}<span style={{fontSize: 40, color: '#9fb3e8'}}>/100</span></div>
      </div>
      <div style={{marginTop: 10, display: 'grid', gap: 4}}>
        {row('sea', cnt('sea'), last?.c === 'sea')}{row('ru', cnt('ru'), last?.c === 'ru')}{row('us', cnt('us'), usHit && t < usD.t + 2)}
      </div>
    </Panel>
    <Pow t={t} t0={usD.t + 0.15} text="BULLSEYE!" x={W / 2} y={430} size={130} rot={-5} />
    <Pow t={t} t0={d9.s} text="FASTER!" x={W / 2 + 180} y={640} rot={9} size={110} color="#ff9b2f" />
    {t > d13.s && t < q1.s - 0.1 && <div style={{position: 'absolute', left: 80, right: 80, top: 640, transform: `scale(${back((t - d13.s) / 0.3)})`, background: 'rgba(8,14,40,0.92)', border: '6px solid #ffe23a', borderRadius: 30, padding: '20px 30px', fontFamily: 'Rubik', fontWeight: 900, color: '#fff'}}>
      <div style={{fontFamily: 'Luckiest', fontSize: 58, textAlign: 'center', color: '#ffe23a'}}>FINAL SCORE</div>
      {([['sea', 66], ['ru', 7], ['br', 3], ['ca', 2], ['us', 1], ['mr', 1]] as [string, number][]).map(([c, v], i) => <div key={c} style={{display: 'flex', alignItems: 'center', gap: 14, fontSize: 44, opacity: cl((t - d13.s - i * 0.12) / 0.2), color: c === 'us' || (c === 'mr' && t > d14.s) ? '#ffe23a' : '#fff'}}>
        {c === 'sea' ? <span>🌊</span> : <Flag c={c} h={38} />}<span style={{flex: 1}}>{NAMES[c]}</span><span>{v}</span></div>)}
    </div>}
    {t > q1.s - 0.1 && <div style={{position: 'absolute', left: 50, right: 50, top: 700, transform: `scale(${back((t - q1.s + 0.1) / 0.3)}) rotate(-3deg)`, background: '#ffe23a', border: '7px solid #0b0f24', borderRadius: 36, padding: '26px 20px', textAlign: 'center', fontFamily: 'Luckiest', fontSize: 82, lineHeight: 1.05, color: '#0b0f24', boxShadow: '0 14px 0 rgba(0,0,0,0.45)'}}>HOW MANY WOULD<br />HIT YOUR<br />COUNTRY? 👇</div>}
    {t < q1.s - 0.1 && <Subs tl={tl} t={t} />}
    {tl.audio && <Audio src={staticFile(tl.audio)} />}
  </AbsoluteFill>;
};

const Dart: React.FC<{stuck?: boolean}> = ({stuck}) => <g>
  <rect x={-6} y={stuck ? -120 : -120} width={12} height={78} rx={5} fill="#e8eef8" stroke={INK} strokeWidth={4} />
  <path d="M -30 -150 L 0 -118 L 30 -150 L 0 -128 Z" fill="#ff3b4e" stroke={INK} strokeWidth={4} />
  <rect x={-9} y={-46} width={18} height={18} rx={4} fill="#ffe23a" stroke={INK} strokeWidth={4} />
  <path d="M -5 -28 L 0 0 L 5 -28 Z" fill="#9aa7bb" stroke={INK} strokeWidth={3} />
</g>;
