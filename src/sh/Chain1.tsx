// Short 1 — "If every American held hands, how far would the chain reach?"
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {W, H, FPS, cl, mez, s5, back, pulse, fmt, rnd, Fonts, Space, Globe, useTex, Ball, talkAmp, Subs, Title, Pow, Panel, Flag, L, TL, INK} from './common';
import tlj from './s1_tl.json';
const tl = tlj as unknown as TL;
export const S1_DUR = Math.ceil(tl.total * FPS);

const RE = 6371, LON0 = -98, LAT0 = 10, US_Y = 0.485;              // US sits 0.485 R above globe centre in this view
const MOON = 384400, LM = MOON - US_Y * RE - 1737;                 // chain length from US to the Moon's surface
const POP = {us: 341.8e6, gb: 69.3e6, jp: 123.8e6, in: 1463.9e6}; // people
const LEN = (c: keyof typeof POP) => (POP[c] * 1.5) / 1000;       // km (1.5 m per person, estimate)
const US_LEN = LEN('us');                                          // ~512,700 km

// chain length (km) over time, keyed to the voice lines
const keys = (): [number, number][] => {
  const a1 = L(tl, 'a1'), a4 = L(tl, 'a4'), a5 = L(tl, 'a5'), a6 = L(tl, 'a6'), a7 = L(tl, 'a7'), a8 = L(tl, 'a8'), a9 = L(tl, 'a9');
  return [[0, 45], [a1.e, 420], [a4.s + 0.3, 700], [a4.e, 3000], [a5.e, 26000], [a6.e, 110000], [a7.e - 0.1, LM], [a8.e, LM], [a9.e, US_LEN]];
};
const KS = keys();
const tipAt = (t: number) => {
  if (t <= KS[0][0]) return KS[0][1];
  for (let i = 1; i < KS.length; i++) if (t < KS[i][0]) {const [ta, la] = KS[i - 1], [tb, lb] = KS[i], u = s5((t - ta) / (tb - ta)); return Math.exp(mez(Math.log(la), Math.log(lb), u));}
  return KS[KS.length - 1][1];
};

export const Chain1: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS, ok = useTex();
  const a1 = L(tl, 'a1'), a2 = L(tl, 'a2'), a4 = L(tl, 'a4'), a5 = L(tl, 'a5'), a7 = L(tl, 'a7'), a8 = L(tl, 'a8'), a9 = L(tl, 'a9'), b1 = L(tl, 'b1'), b2 = L(tl, 'b2'), b4 = L(tl, 'b4'), b5 = L(tl, 'b5'), q1 = L(tl, 'q1');
  const tip = tipAt(t), usTip = Math.min(tip, LM), spare = Math.max(0, tip - LM);
  // ---- camera: zoom follows the tip, then an overview of Earth -> Moon
  const ov = s5((t - (b1.s - 0.45)) / 0.75);
  const sF = 1000 / (Math.min(1.5 * tip, LM) + 1150), sO = (1440 - 600) / LM;
  const s = Math.exp(mez(Math.log(sF), Math.log(sO), ov));
  const shake = (pulse(t, a8.s, 0.5) * 18) * Math.sin(t * 70);
  const Ys = mez(1560 - 200 * cl(1 - tip / 600), 1440, ov) + shake, Xs = W / 2 + Math.sin(t * 0.7) * 10 * (1 - ov);
  const Rdraw = Math.max(RE * s, mez(140, 210, ov));
  const gcx = Xs, gcy = Ys + US_Y * Rdraw;
  const yOf = (km: number) => Ys - km * s;                           // screen y of a point km along the chain
  const moonR = Math.max(1737 * s, 74), moonY = yOf(LM) - moonR, moonX = Xs;
  // ---- chain drawing (balls holding hands, fixed screen spacing)
  const chainBalls = (x0: number, y0: number, y1: number, c: string, seed: number, r = 13, legs?: {x: number}[]) => {
    const out: React.ReactNode[] = []; const sp = r * 2.3;
    const segs: [number, number, number, number][] = legs ? [] : [[x0, y0, x0, y1]];
    if (legs) { // zigzag columns between y0 (bottom) and y1 (top)
      let prog = 0; legs.forEach((g, i) => {const up = i % 2 === 0; segs.push([g.x, up ? y0 : y1, g.x, up ? y1 : y0]); prog++;});
    }
    let k = 0;
    for (const [ax, ay, bx, by] of segs) {
      const len = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.floor(len / sp));
      for (let i = 0; i <= n; i++) {
        const u = i / n, x = mez(ax, bx, u) + Math.sin(i * 0.9 + t * 5 + seed) * 4, y = mez(ay, by, u);
        if (y < -40 || y > H + 40) {k++; continue;}
        out.push(<g key={`${seed}-${k++}`} transform={`translate(${x},${y})`}>
          <clipPath id={`cc${seed}-${k}`}><circle r={r} /></clipPath>
          <image href={staticFile(`flags/${c}.svg`)} x={-r * 1.34} y={-r} width={r * 2.68} height={r * 2} preserveAspectRatio="none" clipPath={`url(#cc${seed}-${k})`} />
          <circle r={r} fill="none" stroke={INK} strokeWidth={2.4} />
          <circle cx={-r * 0.32} cy={-r * 0.12} r={r * 0.17} fill="#fff" /><circle cx={r * 0.26} cy={-r * 0.12} r={r * 0.17} fill="#fff" />
          <circle cx={-r * 0.32} cy={-r * 0.1} r={r * 0.08} fill={INK} /><circle cx={r * 0.26} cy={-r * 0.1} r={r * 0.08} fill={INK} />
        </g>);
      }
    }
    return out;
  };
  // US chain
  const usTopY = yOf(usTip);
  const nodes: React.ReactNode[] = [...chainBalls(Xs, Ys, usTopY, 'us', 1)];
  // speed streaks while the chain shoots up
  if (t < a7.s) for (let i = 0; i < 14; i++) {const ph = (t * 2.2 + rnd(i)) % 1, x = Xs + (rnd(i * 3.3) - 0.5) * 300, y = usTopY + 120 + ph * 900;
    nodes.push(<line key={`st${i}`} x1={x} y1={y} x2={x} y2={y + 70 + rnd(i * 5) * 90} stroke="#fff" strokeOpacity={0.55 * (1 - ph)} strokeWidth={5} strokeLinecap="round" />);}
  // spare coil around the Moon (screen-space spiral)
  if (spare > 0) {
    const turns = (spare / (US_LEN - LM)) * 1.6, n = Math.floor(turns * 26);
    for (let i = 0; i < n; i++) {const a = Math.PI / 2 + (i / 26) * 2 * Math.PI, rr = moonR + 26 + i * 0.9, x = moonX + Math.cos(a) * rr, y = moonY + Math.sin(a) * rr;
      nodes.push(<g key={`sp${i}`} transform={`translate(${x},${y})`}><clipPath id={`spc${i}`}><circle r={12} /></clipPath><image href={staticFile('flags/us.svg')} x={-16} y={-12} width={32} height={24} preserveAspectRatio="none" clipPath={`url(#spc${i})`} /><circle r={12} fill="none" stroke={INK} strokeWidth={2.4} /></g>);}
  }
  // comparison chains in the overview
  const cmp: {c: 'gb' | 'jp'; x: number; line: typeof b1}[] = [{c: 'gb', x: Xs - 330, line: b1}, {c: 'jp', x: Xs - 190, line: b2}];
  const cmpTips: Record<string, {x: number; y: number}> = {};
  for (const k of cmp) {
    const u = s5((t - k.line.s + 0.1) / 1.1); if (t < k.line.s - 0.1) continue;
    const top = yOf(LEN(k.c) * u); cmpTips[k.c] = {x: k.x, y: top};
    nodes.push(...chainBalls(k.x, Ys - 4, top, k.c, k.c === 'gb' ? 7 : 9, 12));
  }
  // India zigzag
  const inU = s5((t - b4.s) / (b5.e - b4.s - 0.2)), inLegs = (LEN('in') / LM) * inU;
  let inTip = {x: 0, y: 0};
  if (t > b4.s - 0.05) {
    const full = Math.floor(inLegs), part = inLegs - full, cols = Array.from({length: Math.ceil(inLegs) || 1}, (_, i) => ({x: Xs + 150 + i * 62}));
    const done = cols.slice(0, full); nodes.push(...chainBalls(0, Ys - 4, yOf(LM), 'in', 11, 12, done));
    if (part > 0.01) {const x = Xs + 150 + full * 62, up = full % 2 === 0, ya = up ? Ys - 4 : yOf(LM), yb = up ? mez(Ys - 4, yOf(LM), part) : mez(yOf(LM), Ys - 4, part);
      nodes.push(...chainBalls(x, ya, yb, 'in', 13, 12)); inTip = {x, y: yb};} else inTip = {x: Xs + 150 + Math.max(0, full - 1) * 62, y: full % 2 ? yOf(LM) : Ys - 4};
  }
  // markers: ISS, GPS
  const mk = (alt: number, label: string, side: number, t0: number, t1: number) => {
    const y = yOf(alt), a = cl((t - t0) / 0.25) * cl((t1 - t) / 0.3); if (a <= 0 || y < 0 || y > H) return null;
    return <div key={label} style={{position: 'absolute', left: Xs + side * 120 - 160, top: y - 46, width: 320, textAlign: 'center', opacity: a, transform: `scale(${back((t - t0) / 0.3)})`}}>
      <svg width={120} height={60} viewBox="-60 -30 120 60"><rect x={-14} y={-10} width={28} height={20} rx={4} fill="#d7dde8" stroke={INK} strokeWidth={4} /><rect x={-56} y={-8} width={36} height={16} fill="#2f6fd6" stroke={INK} strokeWidth={4} /><rect x={20} y={-8} width={36} height={16} fill="#2f6fd6" stroke={INK} strokeWidth={4} /></svg>
      <div style={{fontFamily: 'Rubik', fontWeight: 900, fontSize: 38, color: '#fff', WebkitTextStroke: '8px #0b0f24', paintOrder: 'stroke fill'}}>{label}</div>
    </div>;
  };
  // lead US ball at the top of the chain (lands on the Moon)
  const landed = t > a7.e - 0.1, usBallY = landed ? moonY - moonR - 52 : usTopY - 40;
  const usE = t < a2.s ? 'happy' : t < a7.s ? (t > a5.e ? 'scared' : 'happy') : t < a8.s ? 'shock' : 'laugh';
  const hop = landed ? Math.abs(Math.sin((t - a8.s) * 7)) * 26 * Math.exp(-(t - a8.s) * 1.2) : Math.sin(t * 9) * 5;
  const usR = mez(mez(86, 66, cl(t / 2.5)), 46, ov);
  const ballAt = (x: number, y: number, c: string, r: number, e: string, k: string, sq = 0) => <div key={k} style={{position: 'absolute', left: x, top: y}}><Ball c={c} r={r} e={e as any} t={t} talk={talkAmp(tl, c, t)} sq={sq} /></div>;
  // HUD
  const hudCountry = t < b1.s - 0.2 ? 'us' : t < b2.s - 0.1 ? 'gb' : t < b4.s - 0.1 ? 'jp' : 'in';
  const hudLen = hudCountry === 'us' ? tip : hudCountry === 'in' ? LEN('in') * inU : LEN(hudCountry as 'gb' | 'jp') * s5((t - (hudCountry === 'gb' ? b1 : b2).s + 0.1) / 1.1);
  const pct = hudLen / LM;
  const NAMES: Record<string, string> = {us: 'USA', gb: 'UK', jp: 'JAPAN', in: 'INDIA'};
  return <AbsoluteFill style={{background: '#02040f', overflow: 'hidden'}}>
    <Fonts />
    <Space t={t} dy={tip * s * 0.4} />
    {/* Moon */}
    {moonY + moonR > -50 && <div style={{position: 'absolute', left: moonX - moonR, top: moonY - moonR, width: moonR * 2, height: moonR * 2, borderRadius: '50%', background: 'radial-gradient(circle at 35% 30%, #fbfbf4 0%, #cfcfc6 45%, #8d8d86 100%)', boxShadow: '0 0 60px rgba(255,255,230,0.45)', border: `${Math.max(3, moonR * 0.04)}px solid ${INK}`}}>
      {[[0.3, 0.35, 0.16], [0.62, 0.55, 0.12], [0.45, 0.72, 0.09], [0.7, 0.25, 0.07]].map(([x, y, r], i) => <div key={i} style={{position: 'absolute', left: (x - r) * 2 * moonR, top: (y - r) * 2 * moonR, width: r * 4 * moonR, height: r * 4 * moonR, borderRadius: '50%', background: 'rgba(120,120,112,0.55)'}} />)}
    </div>}
    <Globe cx={gcx} cy={gcy} R={Rdraw} lon={LON0} lat={LAT0} ok={ok} />
    <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>{nodes}</svg>
    {mk(408, 'ISS · 408 km', 1, a4.s, a5.s + 0.2)}
    {mk(20200, 'GPS · 20,200 km', -1, a5.s, a7.s)}
    {/* balls */}
    {ballAt(Xs + (landed ? 0 : 0), usBallY - hop, 'us', usR, usE, 'us', landed ? pulse(t, a8.s, 0.3) : 0)}
    {cmpTips.gb && ballAt(cmpTips.gb.x, cmpTips.gb.y - 50, 'gb', 46, t < b1.e ? 'angry' : 'sad', 'gb')}
    {cmpTips.jp && ballAt(cmpTips.jp.x, cmpTips.jp.y - 50, 'jp', 46, 'sad', 'jp')}
    {t > b4.s - 0.05 && ballAt(inTip.x, inTip.y - 48, 'in', 48, t > b5.s ? 'laugh' : 'happy', 'in')}
    {ov > 0.5 && ['gb', 'jp'].map((c) => cmpTips[c] && <div key={`l${c}`} style={{position: 'absolute', left: cmpTips[c].x - 80, top: Ys + 14, width: 160, textAlign: 'center', fontFamily: 'Rubik', fontWeight: 900, fontSize: 40, color: '#ffe23a', WebkitTextStroke: '8px #0b0f24', paintOrder: 'stroke fill'}}>{Math.round((LEN(c as 'gb') / LM) * 100)}%</div>)}
    {/* title then HUD */}
    <Title t={t} out={a2.e} lines={tl.title as string[]} hi="HANDS" />
    <Panel t={t} t0={a2.e - 0.05}>
      <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
        <Flag c={hudCountry} h={58} />
        <div style={{flex: 1}}>
          <div style={{fontSize: 30, color: '#9fb3e8', letterSpacing: 1}}>{NAMES[hudCountry]} HAND CHAIN</div>
          <div style={{fontSize: 70, lineHeight: 1, color: '#fff'}}>{fmt(hudLen)} <span style={{fontSize: 40}}>km</span></div>
        </div>
        <div style={{textAlign: 'right'}}><div style={{fontSize: 28, color: '#9fb3e8'}}>MOON</div><div style={{fontSize: 52, color: pct >= 1 ? '#5dff8a' : '#ffe23a'}}>{pct >= 1 ? `×${(hudLen / LM).toFixed(1)}` : `${Math.floor(pct * 100)}%`}</div></div>
      </div>
      <div style={{marginTop: 12, height: 22, borderRadius: 11, background: '#1d2a5c', overflow: 'hidden', border: '3px solid #0b0f24'}}><div style={{width: `${Math.min(100, pct * 100)}%`, height: '100%', background: pct >= 1 ? '#5dff8a' : '#ffe23a'}} /></div>
    </Panel>
    <Pow t={t} t0={a4.s + 0.2} text="ZOOM!" x={W / 2 + 250} y={760} rot={8} size={110} />
    <Pow t={t} t0={a8.s} text="TOUCHDOWN!" x={W / 2} y={Math.max(520, moonY + moonR + 150)} size={124} />
    <Pow t={t} t0={b5.s + 0.3} text="×5.7!" x={W / 2 + 280} y={900} rot={10} color="#ff9b2f" size={130} />
    {/* closing question */}
    {t > q1.s - 0.1 && <div style={{position: 'absolute', left: 50, right: 50, top: 760, transform: `scale(${back((t - q1.s + 0.1) / 0.3)}) rotate(-3deg)`, background: '#ffe23a', border: '7px solid #0b0f24', borderRadius: 36, padding: '26px 20px', textAlign: 'center', fontFamily: 'Luckiest', fontSize: 82, lineHeight: 1.05, color: '#0b0f24', boxShadow: '0 14px 0 rgba(0,0,0,0.45)'}}>HOW FAR WOULD<br />YOUR COUNTRY<br />REACH? 👇</div>}
    {t < q1.s - 0.1 && <Subs tl={tl} t={t} />}
    {tl.audio && <Audio src={staticFile(tl.audio)} />}
  </AbsoluteFill>;
};
