import React, {useLayoutEffect, useRef, useState} from 'react';
import {AbsoluteFill, useCurrentFrame, staticFile, delayRender, continueRender, Img} from 'remotion';
import {T, CTRY, MAIN} from './geo';
import {camAt, w2s, View} from './cam';
import {drawMap, setShade} from './draw';

export const FONTS = `
@font-face{font-family:'Lilita';src:url(${staticFile('lilita.woff2')}) format('woff2');}
@font-face{font-family:'Fredoka';font-weight:600;src:url(${staticFile('fredoka600.woff2')}) format('woff2');}
@font-face{font-family:'Fredoka';font-weight:700;src:url(${staticFile('fredoka700.woff2')}) format('woff2');}
@font-face{font-family:'Baloo';font-weight:800;src:url(${staticFile('baloo800.woff2')}) format('woff2');}
`;
const INK = '#0E1B2C';
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const eo = (u: number) => 1 - Math.pow(1 - clamp(u), 3);
const back = (u: number) => { u = clamp(u); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };
const win = (t: number, t0: number, t1: number, fi = 0.3, fo = 0.3) => clamp(Math.min((t - t0) / fi, (t1 - t) / fo));
const fmtPop = (p: number) => (p >= 1e9 ? (p / 1e9).toFixed(2) + ' B' : Math.round(p / 1e6) + ' M');
const fmtArea = (a: number) => (a >= 1e6 ? (a / 1e6).toFixed(1) + 'M km²' : Math.round(a / 1e3) + 'k km²');
const stroke = (w: number, c = INK) => `${w}px ${w}px 0 ${c}, -${w}px ${w}px 0 ${c}, ${w}px -${w}px 0 ${c}, -${w}px -${w}px 0 ${c}, 0 ${w}px 0 ${c}, 0 -${w}px 0 ${c}, ${w}px 0 0 ${c}, -${w}px 0 0 ${c}`;
const Flag: React.FC<{c: string; h?: number; style?: React.CSSProperties}> = ({c, h = 26, style}) => (c ? <Img src={staticFile(`flags/${c}.svg`)} style={{height: h, width: h * 4 / 3, borderRadius: 4, boxShadow: '0 0 0 2px rgba(255,255,255,0.9)', objectFit: 'cover', ...style}} /> : null);

// ---------------------------------------------------------------- canvas map
let TMP: HTMLCanvasElement | null = null;
let shadeHandle: number | null = null; let shadeImg: HTMLImageElement | null = null;
const useShade = () => {
  const [ok, setOk] = useState(!!shadeImg && shadeImg.complete);
  useLayoutEffect(() => {
    if (shadeImg && shadeImg.complete) { setShade(shadeImg); setOk(true); return; }
    const h = delayRender('shade'); const im = new Image(); im.src = staticFile('shade.png');
    im.onload = () => { shadeImg = im; setShade(im); setOk(true); continueRender(h); };
    im.onerror = () => continueRender(h);
  }, []);
  return ok;
};
const MapCanvas: React.FC<{t: number; v: View}> = ({t, v}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const ok = useShade();
  useLayoutEffect(() => {
    const c = ref.current; if (!c) return; const ctx = c.getContext('2d')!;
    drawMap(ctx, t, v);
  }, [t, v[0], v[1], v[2], ok]);
  return <canvas ref={ref} width={1920} height={1080} style={{position: 'absolute', inset: 0}} />;
};

// ---------------------------------------------------------------- overlays
const HUD: React.FC<{t: number}> = ({t}) => {
  const h = T.hud.find((x: any) => t >= x[0] - 0.05 && t <= x[1] + 0.5); if (!h) return null;
  const B = T.blocks[h[2]]; const a = win(t, h[0] - 0.05, h[1] + 0.47, 0.05, 0.05); const u = eo((t - h[0]) / 1.4);
  const x = -560 * (1 - back(Math.min((t - h[0]) / 0.5, 1))) - 560 * (1 - clamp((h[1] + 0.45 - t) / 0.45));
  const fl = B.flags.slice(0, 9); const more = B.flags.length - fl.length;
  const tile = (lab: string, val: string, i: number) => (
    <div style={{flex: 1, background: 'rgba(255,255,255,0.09)', borderRadius: 14, padding: '8px 12px', opacity: clamp((t - h[0] - 0.25 - 0.15 * i) / 0.3), transform: `translateY(${10 * (1 - eo((t - h[0] - 0.25 - 0.15 * i) / 0.4))}px)`}}>
      <div style={{font: "600 17px Fredoka", color: 'rgba(255,255,255,0.65)', letterSpacing: 1.5}}>{lab}</div>
      <div style={{font: "30px Lilita", color: '#fff', whiteSpace: 'nowrap'}}>{val}</div>
    </div>);
  return (
    <div style={{position: 'absolute', left: 36 + x, top: 34, width: 520, opacity: a > 0 ? 1 : 0, borderRadius: 22, overflow: 'hidden', background: 'rgba(14,27,44,0.9)', boxShadow: `0 10px 30px rgba(0,0,0,0.35), 0 0 0 3px ${B.col}`}}>
      <div style={{background: `linear-gradient(100deg, ${B.col}, ${B.col}cc)`, padding: '12px 20px 10px', position: 'relative'}}>
        <div style={{font: '600 18px Fredoka', color: 'rgba(255,255,255,0.92)', letterSpacing: 2}}>NEW COUNTRY · {B.lang.toUpperCase()}</div>
        <div style={{font: '48px Lilita', color: '#fff', textShadow: stroke(2.5, 'rgba(0,0,0,0.35)'), lineHeight: 1.05}}>{B.name}</div>
      </div>
      <div style={{display: 'flex', gap: 10, padding: '12px 14px 8px'}}>
        {tile('COUNTRIES', String(Math.round(B.n * u)), 0)}
        {tile('AREA', fmtArea(B.area * u), 1)}
        {tile('PEOPLE', fmtPop(B.pop * u), 2)}
      </div>
      <div style={{display: 'flex', gap: 8, padding: '4px 16px 14px', alignItems: 'center'}}>
        {fl.map((c: string, i: number) => <Flag key={c} c={c} h={24} style={{opacity: clamp((t - h[0] - 0.6 - 0.07 * i) / 0.2), transform: `scale(${back((t - h[0] - 0.6 - 0.07 * i) / 0.3)})`}} />)}
        {more > 0 ? <div style={{font: '600 20px Fredoka', color: '#fff', opacity: clamp((t - h[0] - 1.3) / 0.3)}}>+{more}</div> : null}
      </div>
    </div>);
};
const Trophy: React.FC<{s: number}> = ({s}) => (
  <svg width={s} height={s} viewBox="0 0 64 64"><path d="M18 6h28v8h10c0 12-6 20-14 21-2 5-5 8-8 9v8h10v6H20v-6h10v-8c-3-1-6-4-8-9C14 34 8 26 8 14h10z" fill="#FFD23F" stroke={INK} strokeWidth="3" strokeLinejoin="round" /><path d="M14 18c0 7 3 11 6 12M50 18c0 7-3 11-6 12" stroke={INK} strokeWidth="3" fill="none" /></svg>);
const Pops: React.FC<{t: number}> = ({t}) => (<>{T.pops.filter((p: any) => t >= p.t0 - 0.05 && t <= p.t1 + 0.35).map((p: any, i: number) => {
  const a = win(t, p.t0, p.t1, 0.2, 0.3); const s = back((t - p.t0) / 0.35);
  const big = p.kind === 'num' ? 118 : p.kind === 'count' ? 120 : 84;
  let txt = p.txt;
  if (p.kind === 'count') { const n = Math.round(195 - (195 - 64) * eo((t - p.t0 - 0.3) / 1.6)); txt = `195 → ${n}`; }
  const rot = p.kind === 'stamp' ? -7 : (Math.sin((t - p.t0) * 3) * 1.5);
  return (
    <div key={i} style={{position: 'absolute', left: p.x * 1920, top: p.y * 1080, transform: `translate(-50%,-50%) scale(${s}) rotate(${rot}deg)`, opacity: a, textAlign: 'center', whiteSpace: 'nowrap'}}>
      {p.pre ? <div><div style={{display: 'inline-block', marginBottom: 16, font: '46px Lilita', color: '#fff', background: p.col, padding: '4px 26px', borderRadius: 999, boxShadow: '0 0 0 4px #fff, 0 6px 0 rgba(0,0,0,0.25)', letterSpacing: 1}}>{p.pre}</div></div> : null}
      {p.kind === 'trophy' ? (
        <div style={{display: 'flex', alignItems: 'center', gap: 14, justifyContent: 'center'}}>
          {Array.from({length: Math.min(parseInt(p.txt, 10), 7)}).map((_, j) => <div key={j} style={{transform: `scale(${back((t - p.t0 - 0.12 * j) / 0.3)}) translateY(${-6 * Math.abs(Math.sin((t - p.t0) * 4 + j))}px)`}}><Trophy s={78} /></div>)}
          <div style={{font: '110px Lilita', color: '#FFD23F', textShadow: stroke(5) + ', 0 8px 0 rgba(0,0,0,0.3)', marginLeft: 8}}>{p.txt}</div>
        </div>) : p.kind === 'stamp' ? (
        <div style={{font: '76px Lilita', color: '#fff', padding: '6px 26px', border: `7px solid #fff`, borderRadius: 18, background: p.col, boxShadow: '0 8px 0 rgba(0,0,0,0.3)', textShadow: stroke(3)}}>{txt}</div>) : (
        <div style={{font: `${big}px Lilita`, color: '#fff', textShadow: `${stroke(6)}, 0 10px 0 ${p.col}, 0 14px 18px rgba(0,0,0,0.4)`, lineHeight: 1}}>{txt}</div>)}
      {p.sub ? <div style={{display: 'inline-block', marginTop: 14, font: '700 30px Fredoka', color: '#fff', background: p.col === '#FFFFFF' ? INK : p.col, padding: '4px 18px', borderRadius: 999, boxShadow: `0 0 0 4px #fff, 0 6px 0 rgba(0,0,0,0.25)`, letterSpacing: 1}}>{p.sub}</div> : null}
    </div>);
})}</>);
const Pins: React.FC<{t: number; v: View}> = ({t, v}) => (<>{T.pins.filter((p: any) => t >= p.t0 - 0.05 && t <= p.t1 + 0.3).map((p: any, i: number) => {
  const [x, y] = w2s(v, p.p[0], p.p[1]); const a = win(t, p.t0, p.t1, 0.2, 0.3); const s = back((t - p.t0) / 0.35);
  return (
    <div key={i} style={{position: 'absolute', left: x, top: y, opacity: a}}>
      <div style={{position: 'absolute', left: -9, top: -9, width: 18, height: 18, borderRadius: 9, background: p.col, border: `4px solid ${INK}`, transform: `scale(${s})`}} />
      <div style={{position: 'absolute', left: -9, top: -9, width: 18, height: 18, borderRadius: 9, border: `3px solid ${p.col}`, transform: `scale(${1 + 2.5 * ((t - p.t0) % 1.2)})`, opacity: 1 - ((t - p.t0) % 1.2) / 1.2}} />
      {p.off ? <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: clamp(s)}} width={1} height={1}><line x1={0} y1={0} x2={p.off[0]} y2={p.off[1]} stroke={INK} strokeWidth={8} strokeLinecap="round" /><line x1={0} y1={0} x2={p.off[0]} y2={p.off[1]} stroke={p.col} strokeWidth={4} strokeLinecap="round" /></svg> : null}
      <div style={{position: 'absolute', ...(p.off ? {left: p.off[0]} : p.left ? {right: 16} : p.down ? {left: 0} : {left: 16}), top: p.off ? p.off[1] - 20 : p.down ? 44 : -50, transform: p.off ? `translateX(-50%) scale(${s})` : p.down ? `translateX(-50%) scale(${s})` : `scale(${s})`, transformOrigin: p.off ? '50% 50%' : p.down ? '50% 0%' : p.left ? '100% 100%' : '0% 100%', font: '30px Lilita', color: INK, background: p.col, padding: '2px 14px', borderRadius: 10, whiteSpace: 'nowrap', boxShadow: `0 0 0 3px ${INK}, 0 5px 0 rgba(0,0,0,0.3)`}}>{p.label}</div>
    </div>);
})}</>);
const Tags: React.FC<{t: number; v: View}> = ({t, v}) => (<>{T.tags.filter((p: any) => t >= p.t0 - 0.05 && t <= p.t1 + 0.3).map((p: any, i: number) => {
  const c = CTRY[MAIN[p.iso]]; const [x, y] = w2s(v, c.lp[0], c.lp[1]); const a = win(t, p.t0, p.t1, 0.15, 0.25); const s = back((t - p.t0) / 0.3);
  const R = Math.min(Math.max(c.lr * 0.6, 2), 46) * v[2];
  return <div key={i} style={{position: 'absolute', left: x, top: y - Math.max(R, 10) - 30, transform: `translate(-50%,-100%) scale(${s})`, opacity: a, font: '28px Lilita', color: p.col === '#FFFFFF' ? INK : INK, background: p.col, padding: '3px 14px', borderRadius: 999, whiteSpace: 'nowrap', boxShadow: `0 0 0 3px ${INK}, 0 5px 0 rgba(0,0,0,0.25)`}}>{p.txt}</div>;
})}</>);
const RegionLabels: React.FC<{t: number; v: View}> = ({t, v}) => (<>{T.regions.filter((r: any) => t >= r.t0 && t <= r.t1 + 0.3).flatMap((r: any, i: number) => r.labels.map((l: any, j: number) => {
  if (r.d && j === 0) return null; // Telangana + Andhra share a label
  const [x, y] = w2s(v, l[0][0], l[0][1]); const a = win(t, r.t0 + 0.25 * j, r.t1, 0.25, 0.3);
  return <div key={i + '_' + j} style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${back((t - r.t0 - 0.25 * j) / 0.3)})`, opacity: a, font: '30px Lilita', color: '#fff', textShadow: stroke(3), whiteSpace: 'nowrap'}}>{l[1]}</div>;
}))}</>);
// speech bubbles
const Bubble: React.FC<{t: number; v: View}> = ({t, v}) => {
  const ref = useRef<HTMLDivElement>(null);
  const s = T.spk.find((x: any) => t >= x.t0 - 0.15 && t <= x.t1 + 0.35);
  useLayoutEffect(() => { const e = ref.current; if (e && s && e.scrollHeight > s.box[3] + 1) console.log('OVERFLOW ' + s.i + ' ' + e.scrollHeight + ' ' + s.box[3]); });
  if (!s) return null;
  const c = CTRY[MAIN[s.iso]]; const [fx, fy0] = w2s(v, c.lp[0], c.lp[1]); const fy = fy0 - 8;
  const text: string = T.text[s.i]; const a = win(t, s.t0 - 0.15, s.t1 + 0.35, 0.15, 0.2);
  const n = Math.floor(clamp((t - s.t0 + 0.05) / Math.max(0.4, (s.t1 - s.t0) * 0.75)) * text.length);
  const [dx, dy, W, H] = s.box; const bx = fx + dx, by = fy + dy;
  const R = Math.min(70, Math.max(36, Math.min(Math.max(c.lr * 0.6, 2), 46) * v[2]));
  // tail: from the box edge to the rim of the speaker's face
  const lx = -dx, ly = -dy; const qx = Math.max(46, Math.min(W - 46, lx)), qy = Math.max(34, Math.min(H - 34, ly));
  const inX = lx > 46 && lx < W - 46; const ex = inX ? qx : lx < 0 ? 0 : W, ey = inX ? (ly < 0 ? 0 : H) : Math.max(34, Math.min(H - 34, ly));
  const ax = inX ? ex : lx < 0 ? 24 : W - 24, ay = inX ? (ly < 0 ? 24 : H - 24) : ey;
  const d = Math.hypot(lx - ax, ly - ay) || 1, ux = (lx - ax) / d, uy = (ly - ay) / d; const tipx = lx - ux * (R + 8), tipy = ly - uy * (R + 8);
  const hw = 20;
  return (
    <div style={{position: 'absolute', left: bx, top: by, width: W, height: H, opacity: a, transform: `scale(${back((t - s.t0 + 0.15) / 0.3)})`, transformOrigin: `${lx}px ${ly}px`}}>
      <div style={{position: 'absolute', inset: 0, background: '#fff', borderRadius: 26, boxShadow: `0 0 0 5px ${INK}, 0 10px 0 rgba(0,0,0,0.25)`}} />
      <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={W} height={H}>
        <path d={`M${ax - uy * hw} ${ay + ux * hw} L${tipx} ${tipy} L${ax + uy * hw} ${ay - ux * hw}`} fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <rect x={2} y={2} width={W - 4} height={H - 4} rx={24} fill="#fff" />
      </svg>
      <div style={{position: 'absolute', left: 18, top: -24, display: 'flex', alignItems: 'center', gap: 10, background: '#FFD23F', padding: '4px 14px 4px 8px', borderRadius: 999, boxShadow: `0 0 0 4px ${INK}`}}>
        <Flag c={T.spflag[s.i]} h={26} /><span style={{font: '26px Lilita', color: INK}}>{T.spname[s.i]}</span>
      </div>
      <div ref={ref} style={{position: 'absolute', left: 0, top: 0, width: W, height: H, boxSizing: 'border-box', padding: '30px 26px 14px', font: '700 36px Fredoka', color: INK, lineHeight: 1.18}}>{text.slice(0, n)}<span style={{opacity: 0}}>{text.slice(n)}</span></div>
    </div>);
};
// narrator captions (karaoke style)
const Captions: React.FC<{t: number}> = ({t}) => {
  if (T.spk.some((x: any) => t >= x.t0 - 0.15 && t <= x.t1 + 0.35)) return null;
  if (T.cards.some((c: any) => (c.kind === 'ask' || c.kind === 'title') && t >= c.t0 && t <= c.t1)) return null;
  const c = T.caps.find((x: any) => t >= x.t0 - 0.05 && t <= x.t1 + 0.25); if (!c || !c.w.length) return null;
  // chunk words into groups of <= 5 (break after punctuation)
  const groups: any[][] = []; let g: any[] = [];
  for (const w of c.w) { g.push(w); if (g.length >= 5 || /[.,!?:;]$/.test(w[0])) { groups.push(g); g = []; } }
  if (g.length) groups.push(g);
  let gi = groups.findIndex((gr) => t < gr[gr.length - 1][2] + 0.08); if (gi < 0) gi = groups.length - 1;
  const gr = groups[gi]; const tg = gr[0][1];
  return (
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 64, display: 'flex', justifyContent: 'center'}}>
      <div style={{display: 'flex', gap: 14, transform: `scale(${0.9 + 0.1 * back((t - tg + 0.05) / 0.18)})`}}>
        {gr.map((w: any, i: number) => {
          const on = t >= w[1] - 0.03; const cur = t >= w[1] - 0.03 && t < w[2] + 0.05;
          return <span key={i} style={{font: '58px Lilita', color: cur ? '#FFD23F' : '#FFFFFF', opacity: on ? 1 : 0.55, textShadow: stroke(4.5) + ', 0 6px 0 rgba(0,0,0,0.35)', transform: `translateY(${cur ? -4 : 0}px)`, display: 'inline-block'}}>{w[0].toUpperCase()}</span>;
        })}
      </div>
    </div>);
};
// cards: title, rule, duel, vs, ask
const Cards: React.FC<{t: number}> = ({t}) => (<>{T.cards.filter((c: any) => t >= c.t0 - 0.05 && t <= c.t1 + 0.4 && c.kind !== 'chaos').map((c: any, i: number) => {
  const a = win(t, c.t0, c.t1, 0.25, 0.35);
  if (c.kind === 'title' || c.kind === 'ask') {
    const s1 = back((t - c.t0) / 0.4), s2 = back((t - c.t0 - 0.18) / 0.45);
    return (
      <div key={i} style={{position: 'absolute', left: 0, right: 0, top: c.kind === 'ask' ? 330 : 300, textAlign: 'center', opacity: a}}>
        <div style={{display: 'inline-block', transform: `scale(${s1}) rotate(-2deg)`, font: '86px Lilita', color: '#fff', background: INK, padding: '6px 34px', borderRadius: 20, boxShadow: '0 0 0 6px #fff, 0 12px 0 rgba(0,0,0,0.3)'}}>{c.a}</div><br />
        <div style={{display: 'inline-block', marginTop: 26, transform: `scale(${s2}) rotate(1.5deg)`, font: '120px Lilita', color: INK, background: '#FFD23F', padding: '4px 40px', borderRadius: 24, boxShadow: '0 0 0 7px #fff, 0 14px 0 rgba(0,0,0,0.3)'}}>{c.b}</div>
        {c.kind === 'ask' ? <div style={{marginTop: 30, font: '700 38px Fredoka', color: '#fff', textShadow: stroke(3), opacity: clamp((t - c.t0 - 0.6) / 0.3)}}>Tell us in the comments 👇</div> : null}
      </div>);
  }
  if (c.kind === 'rule') {
    return (
      <div key={i} style={{position: 'absolute', left: 0, right: 0, top: 250, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22, opacity: a}}>
        {c.steps.map((s: any, j: number) => {
          const u = (t - s[0]) / 0.4; if (u < 0) return null;
          const first = j === 0;
          return <div key={j} style={{transform: `scale(${back(u)}) rotate(${first ? -2 : j === 2 ? 1.5 : 0}deg)`, font: first ? '96px Lilita' : j === 1 ? '700 46px Fredoka' : '78px Lilita', color: first ? INK : j === 1 ? '#fff' : INK, background: first ? '#FFD23F' : j === 1 ? INK : '#fff', padding: first ? '2px 40px' : '14px 34px', borderRadius: 22, boxShadow: '0 0 0 6px #fff, 0 12px 0 rgba(0,0,0,0.3)', maxWidth: 1300, textAlign: 'center'}}>{s[1]}</div>;
        })}
      </div>);
  }
  if (c.kind === 'duel' || c.kind === 'vs') {
    const A = T.blocks[c.a], Bk = T.blocks[c.b]; const big = c.kind === 'vs'; const W = big ? 1180 : 760;
    const rows = c.kind === 'vs' ? c.rows.map((r: any) => ({t: r[0], lab: r[1], va: r[2], vb: r[3], win: r[4]})) : c.rows.map((r: any, j: number) => ({t: c.t0 + 0.6 + 1.6 * j, lab: r[0], va: r[1], vb: r[2], win: r[3]}));
    const y0 = big ? 170 : 600;
    return (
      <div key={i} style={{position: 'absolute', left: (1920 - W) / 2, top: y0, width: W, opacity: a, transform: `translateY(${40 * (1 - eo((t - c.t0) / 0.4))}px)`}}>
        <div style={{display: 'flex', alignItems: 'stretch', borderRadius: 24, overflow: 'hidden', boxShadow: `0 0 0 6px #fff, 0 12px 0 rgba(0,0,0,0.3)`}}>
          <div style={{flex: 1, background: A.col, padding: '14px 20px', font: `${big ? 62 : 44}px Lilita`, color: '#fff', textShadow: stroke(3), textAlign: 'center'}}>{A.name}</div>
          <div style={{background: INK, color: '#FFD23F', font: `${big ? 64 : 44}px Lilita`, padding: '12px 22px', display: 'flex', alignItems: 'center'}}>VS</div>
          <div style={{flex: 1, background: Bk.col, padding: '14px 20px', font: `${big ? 62 : 44}px Lilita`, color: '#fff', textShadow: stroke(3), textAlign: 'center'}}>{Bk.name}</div>
        </div>
        <div style={{marginTop: 16, background: 'rgba(14,27,44,0.92)', borderRadius: 22, padding: '10px 22px', boxShadow: '0 0 0 4px rgba(255,255,255,0.85)'}}>
          {rows.map((r: any, j: number) => {
            const u = (t - r.t) / 0.35; if (u < 0) return null;
            const wa = r.win === 0, wb = r.win === 1;
            const cell = (val: string, w: boolean, col: string) => <div style={{flex: 1, textAlign: 'center', font: `${big ? 58 : 42}px Lilita`, color: w ? '#fff' : 'rgba(255,255,255,0.7)', transform: `scale(${w ? 1 + 0.08 * back(u) : 1})`}}><span style={{background: w ? col : 'transparent', padding: '0 14px', borderRadius: 12, boxShadow: w ? '0 0 0 3px #fff' : 'none'}}>{val}{w ? ' ✓' : ''}</span></div>;
            return (
              <div key={j} style={{display: 'flex', alignItems: 'center', padding: '10px 0', borderTop: j ? '2px solid rgba(255,255,255,0.12)' : 'none', opacity: clamp(u), transform: `translateX(${30 * (1 - eo(u))}px)`}}>
                {cell(r.va, wa, A.col)}
                <div style={{width: big ? 250 : 170, textAlign: 'center', font: `700 ${big ? 28 : 22}px Fredoka`, color: '#FFD23F', letterSpacing: 2}}>{r.lab}</div>
                {cell(r.vb, wb, Bk.col)}
              </div>);
          })}
        </div>
      </div>);
  }
  return null;
})}</>);
const Vignette = () => <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 58%, rgba(4,20,34,0.42) 100%)', pointerEvents: 'none'}} />;
export const Lang: React.FC<{mapOnly?: boolean}> = ({mapOnly}) => {
  const f = useCurrentFrame(); const t = f / 60; const v = camAt(t);
  return (
    <AbsoluteFill style={{background: '#0b3a55'}}>
      <style>{FONTS}</style>
      <MapCanvas t={t} v={v} />
      {mapOnly ? null : <>
      <Vignette />
      <RegionLabels t={t} v={v} />
      <Tags t={t} v={v} />
      <Pins t={t} v={v} />
      <HUD t={t} />
      <Pops t={t} />
      <Cards t={t} />
      <Bubble t={t} v={v} />
      <Captions t={t} />
      </>}
    </AbsoluteFill>);
};
export const LANG_FRAMES: number = T.total;
