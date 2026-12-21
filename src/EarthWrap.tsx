// "How many times can your country wrap around the Earth?" — flag globe, rope rings, earth meter, rounds.
import React, {useLayoutEffect, useRef, useState} from 'react';
import {AbsoluteFill, staticFile, useCurrentFrame, delayRender, continueRender, Easing, interpolate, Audio, Img} from 'remotion';
import {Eyes, Expr} from './HospChars';
import CEN from './centroids.json';

type Ev = {kind: string; text: string; s: number; d: number; c?: string; km?: number; laps?: number; quip?: string; card?: string; n?: number; name?: string; unit?: string; opts?: string[]; a?: string; b?: string; demo?: string; round?: number; items?: any[]};
export type ETL = {fps: number; total: number; ev: Ev[]; audio?: string};
const W = 1920, H = 1080, INK = '#0e1733', EARTH = 40075;
const GX = 830, GY = 520, R = 300;
const FONT = 'Fredoka', TITLE = 'Lilita';
const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (t: number) => Easing.bezier(0.33, 0, 0.2, 1)(cl(t));
const NAME: Record<string, string> = {es: 'SPAIN', mx: 'MEXICO', ar: 'ARGENTINA', cl: 'CHILE', br: 'BRAZIL', ca: 'CANADA', ru: 'RUSSIA', gb: 'UNITED KINGDOM', au: 'AUSTRALIA', ph: 'PHILIPPINES', id: 'INDONESIA', no: 'NORWAY', de: 'GERMANY', us: 'UNITED STATES', eu: 'EUROPEAN UNION', cn: 'CHINA', in: 'INDIA', fr: 'FRANCE', va: 'VATICAN CITY', sv: 'EL SALVADOR', gt: 'GUATEMALA', do: 'DOMINICAN REP.', ec: 'ECUADOR', uy: 'URUGUAY', pe: 'PERU', co: 'COLOMBIA'};
const fmt = (n: number) => Math.round(n).toLocaleString('en-US');
const lapsTxt = (l: number) => l < 10 ? l.toFixed(2) : l < 100 ? l.toFixed(1) : String(Math.round(l));

// ---------------------------------------------------------------- texture
let TEX: ImageData | null = null;
const useTex = () => {
  const [ok, setOk] = useState(!!TEX);
  const [h] = useState(() => TEX ? null : delayRender('tex'));
  useLayoutEffect(() => {
    if (TEX) { setOk(true); return; }
    const im = new Image(); im.src = staticFile('earth_flags.jpg');
    im.onload = () => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d')!; x.drawImage(im, 0, 0); TEX = x.getImageData(0, 0, im.width, im.height); setOk(true); if (h !== null) continueRender(h); };
  }, []);
  return ok;
};

// ---------------------------------------------------------------- globe (per-pixel orthographic with light)
const Globe: React.FC<{lon: number; lat: number; dim: number; ok: boolean}> = ({lon, lat, dim, ok}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const c = ref.current; if (!c || !TEX) return;
    const S = 2 * R + 8; const ctx = c.getContext('2d')!;
    const img = ctx.createImageData(S, S); const o = img.data; const src = TEX.data, TW = TEX.width, TH = TEX.height;
    const l0 = (lon * Math.PI) / 180, p0 = (lat * Math.PI) / 180, cp = Math.cos(p0), sp = Math.sin(p0);
    const L = [-0.42, -0.55, 0.72], ln = Math.hypot(L[0], L[1], L[2]);
    for (let y = 0; y < S; y++) {
      const ny = (y + 0.5 - S / 2) / R;
      for (let x = 0; x < S; x++) {
        const nx = (x + 0.5 - S / 2) / R; const r2 = nx * nx + ny * ny; if (r2 > 1) continue;
        const nz = Math.sqrt(1 - r2);
        const y3 = -ny * cp + nz * sp, z3 = ny * sp + nz * cp;
        const la = Math.asin(cl(y3, -1, 1)), lo = l0 + Math.atan2(nx, z3);
        const u = (((lo / (2 * Math.PI) + 0.5) % 1) + 1) % 1, v = 0.5 - la / Math.PI;
        const ti = (Math.min(TH - 1, Math.floor(v * TH)) * TW + Math.floor(u * TW)) * 4;
        const dif = Math.max(0, (nx * L[0] + ny * L[1] + nz * L[2]) / ln);
        const sh = (0.5 + 0.62 * dif) * (1 - dim * 0.45), rim = Math.pow(1 - nz, 2.5) * 0.55;
        const a = Math.min(1, (1 - Math.sqrt(r2)) * R * 0.9);
        const k = (y * S + x) * 4;
        o[k] = Math.min(255, src[ti] * sh + 70 * rim); o[k + 1] = Math.min(255, src[ti + 1] * sh + 130 * rim); o[k + 2] = Math.min(255, src[ti + 2] * sh + 230 * rim); o[k + 3] = 255 * a;
      }
    }
    ctx.putImageData(img, 0, 0);
  });
  return <canvas ref={ref} width={2 * R + 8} height={2 * R + 8} style={{position: 'absolute', left: GX - R - 4, top: GY - R - 4}} />;
};

// ---------------------------------------------------------------- rope rings
const ringGeo = (j: number, n: number) => {
  const sp = Math.min(46, (1.62 * R) / Math.max(1, n)); const yc = (j - (n - 1) / 2) * sp;
  const rx = Math.sqrt(Math.max(0, R * R - yc * yc)) * 1.02 + 10, ry = rx * 0.2;
  return {yc, rx, ry, th: Math.min(34, sp * 0.95)};
};
const Rope: React.FC<{c: string; prog: number; total: number; layer: 'back' | 'front'}> = ({c, prog, total, layer}) => {
  if (prog <= 0) return null;
  const n = Math.min(14, Math.max(1, Math.ceil(total)));
  const shown = (prog / Math.max(total, 1e-6)) * Math.max(n, total < 1 ? total : n);
  const tiles: React.ReactNode[] = [];
  const NT = 56;
  for (let j = 0; j < n; j++) {
    const fr = cl(shown - j); if (fr <= 0) break;
    const {yc, rx, ry, th} = ringGeo(j, n);
    const cnt = Math.floor(NT * fr);
    for (let i = 0; i < cnt; i++) {
      const t0 = i / NT, t1 = (i + 1) / NT;
      const a0 = Math.PI - 2 * Math.PI * t0, a1 = Math.PI - 2 * Math.PI * t1;
      const am = (a0 + a1) / 2; const z = Math.sin(am);
      if ((layer === 'front') !== (z >= 0)) continue;
      const x0 = rx * Math.cos(a0), y0 = yc + ry * Math.sin(a0), x1 = rx * Math.cos(a1), y1 = yc + ry * Math.sin(a1);
      const len = Math.hypot(x1 - x0, y1 - y0) + 1.2, ang = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI;
      const h = th * (0.8 + 0.2 * Math.max(0, z));
      tiles.push(<g key={j * 1000 + i} transform={`translate(${GX + (x0 + x1) / 2},${GY + (y0 + y1) / 2}) rotate(${ang})`} opacity={layer === 'back' ? 0.55 : 1}>
        <image href={staticFile(`flags/${c}.svg`)} x={-len / 2} y={-h / 2} width={len} height={h} preserveAspectRatio="none" />
        <rect x={-len / 2} y={-h / 2} width={len} height={h} fill="none" stroke="rgba(10,15,40,0.35)" strokeWidth={1} />
      </g>);
    }
  }
  return <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>{tiles}</svg>;
};

// ---------------------------------------------------------------- countryball from flag-icons
const BallImg: React.FC<{c: string; r: number; e: Expr; t: number}> = ({c, r, e, t}) => <svg width={r * 2.4} height={r * 2.4} viewBox={`${-r * 1.2} ${-r * 1.2} ${r * 2.4} ${r * 2.4}`} style={{overflow: 'visible'}}>
  <clipPath id={`bi${c}${r}`}><circle r={r} /></clipPath>
  <g clipPath={`url(#bi${c}${r})`}><image href={staticFile(`flags/${c}.svg`)} x={-r * 1.34} y={-r} width={r * 2.68} height={r * 2} preserveAspectRatio="none" /><circle r={r} fill="url(#bshade)" /></g>
  <defs><radialGradient id="bshade" cx="0.35" cy="0.3" r="0.75"><stop offset="0" stopColor="#fff" stopOpacity="0.35" /><stop offset="0.6" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.3" /></radialGradient></defs>
  <circle r={r} fill="none" stroke={INK} strokeWidth={r * 0.07} />
  <Eyes r={r} e={e} look={0} blink={(t % 200) < 7 ? 1 : 0} t={t} />
</svg>;

// ---------------------------------------------------------------- text with *highlights*
const Hi: React.FC<{text: string}> = ({text}) => <>{text.split('*').map((p, i) => <span key={i} style={{color: i % 2 ? '#ffd23f' : undefined}}>{p}</span>)}</>;
const Caption: React.FC<{e: Ev; f: number}> = ({e, f}) => {
  const t = f - e.s; const a = ease(t / 8) * (1 - cl((t - e.d + 4) / 4));
  return <div style={{position: 'absolute', left: 300, right: 300, bottom: 40, display: 'flex', justifyContent: 'center', opacity: a}}>
    <div style={{background: 'rgba(8,14,40,0.88)', borderRadius: 18, padding: '12px 28px', fontFamily: FONT, fontWeight: 700, fontSize: 34, color: '#fff', textAlign: 'center', lineHeight: 1.22}}><Hi text={e.text} /></div>
  </div>;
};

// ---------------------------------------------------------------- the composition
export const EarthWrap: React.FC<{tl: ETL}> = ({tl}) => {
  const texOk = useTex();
  const f = useCurrentFrame();
  const ev = tl.ev;
  let ci = 0; for (let i = 0; i < ev.length; i++) if (ev[i].s <= f) ci = i;
  const cur = ev[ci];
  // current round + its items so far
  let rd: Ev | undefined; for (let i = ci; i >= 0; i--) if (ev[i].kind === 'round') { rd = ev[i]; break; }
  const items = ev.filter((e) => e.kind === 'item' && rd && e.round === rd.n && e.s <= f);
  const it = [...ev.slice(0, ci + 1)].reverse().find((e) => e.kind === 'item' && (!rd || e.round === rd.n));
  const itemActive = it && f - it.s < it.d + 40 && cur.kind !== 'round';
  // rope progress
  const laps = it ? (it.km! / EARTH) : 0;
  const g = it ? Math.min(it.d * 0.8, 60 * (1.4 + 0.55 * Math.log2(1 + laps))) : 1;
  const prog = it && itemActive ? laps * ease((f - it.s - 8) / g) : 0;
  // globe orientation: drift + turn to country
  const tgt = it && itemActive ? (CEN as any)[it.c!] || [0, 20] : null;
  const baseLon = -20 + f * 0.05;
  let lon = baseLon, lat = 12;
  if (tgt) { const k = ease((f - it!.s) / 40); let dl = ((tgt[0] - baseLon + 540) % 360) - 180; lon = baseLon + dl * k; lat = 12 + (cl(tgt[1], -30, 45) - 12) * k * 0.7; }
  const dim = cur.kind === 'round' ? ease((f - cur.s) / 12) * (1 - cl((f - cur.s - cur.d + 12) / 12)) : 0;
  // eyes expression
  const exprE: Expr = cur.kind === 'answer' ? 'shock' : it && itemActive && prog > 0 ? (laps >= 1 && prog >= 1 ? 'happy' : f - it.s > g ? 'sad' : 'normal') : 'normal';
  const bob = Math.sin(f / 40) * 6;
  // meter
  const hold = it && !itemActive && rd && it.round === rd.n;
  const lapsNow = hold ? laps : prog;
  const rope = laps > 0 ? (lapsNow / laps) * it!.km! : 0;
  const left = EARTH * Math.max(1, Math.ceil(lapsNow - 1e-9)) - rope;
  const done = it && f - it.s > g + 8;
  const meter = rd && f > rd.s + rd.d - 20 && <div style={{position: 'absolute', right: 48, top: 36, width: 380, background: 'rgba(8,14,40,0.92)', border: '3px solid #2f6fd6', borderRadius: 16, padding: '12px 18px', fontFamily: FONT, fontWeight: 700, color: '#fff'}}>
    <div style={{fontSize: 18, color: '#8fb6ff', letterSpacing: 1}}>EARTH METER</div>
    <div style={{fontFamily: TITLE, fontSize: 64, lineHeight: 1}}>{lapsTxt(lapsNow)} <span style={{fontSize: 30, color: '#ffd23f'}}>{lapsNow >= 1.995 ? 'LAPS' : 'LAP'}</span></div>
    <div style={{height: 12, borderRadius: 6, background: '#22305e', margin: '8px 0', overflow: 'hidden'}}><div style={{height: '100%', width: `${cl(lapsNow % 1 || (lapsNow > 0 ? 1 : 0)) * 100}%`, background: lapsNow >= 1 ? '#3ddc84' : '#ff9f1c'}} /></div>
    <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 20}}><span>ROPE</span><span>{fmt(rope)} km</span></div>
    <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 20, color: lapsNow >= 1 && Math.abs(lapsNow - Math.round(lapsNow)) > 0.001 && lapsNow % 1 < 0.5 ? '#3ddc84' : '#ff6b6b'}}><span>{lapsNow >= 1 ? 'LEFT OVER' : 'MISSING'}</span><span>{fmt(lapsNow >= 1 ? rope - EARTH * Math.floor(lapsNow) : left)} km</span></div>
    {items.length > 0 && <div style={{marginTop: 10, borderTop: '2px solid #22305e', paddingTop: 8}}>
      {items.slice(-9).map((x) => { const l = x.km / EARTH; const fin = f - x.s > 50; return <div key={x.s} style={{display: 'flex', alignItems: 'center', gap: 10, fontSize: 20, padding: '3px 0', background: x === it ? 'rgba(255,255,255,0.12)' : undefined, borderRadius: 6}}>
        <img src={staticFile(`flags/${x.c}.svg`)} style={{width: 30, height: 22, borderRadius: 3}} />
        <span style={{flex: 1}}>{NAME[x.c] || x.c}</span><span>{fin ? lapsTxt(l) : '…'}</span><span style={{color: l >= 1 ? '#3ddc84' : '#ff6b6b', width: 22}}>{fin ? (l >= 1 ? '✔' : '✘') : ''}</span>
      </div>; })}
    </div>}
  </div>;
  // country label
  const label = it && itemActive && <div style={{position: 'absolute', left: GX + R + 60, top: GY - 120, opacity: ease((f - it.s) / 10), transform: `scale(${0.8 + 0.2 * ease((f - it.s) / 10)})`, textAlign: 'center', fontFamily: TITLE, color: '#fff'}}>
    <img src={staticFile(`flags/${it.c}.svg`)} style={{width: 120, height: 90, borderRadius: 8, border: '4px solid #fff', boxShadow: '0 6px 0 rgba(0,0,0,.3)'}} />
    <div style={{fontSize: 46, WebkitTextStroke: `2px ${INK}`}}>{NAME[it.c!]}</div>
    <div style={{display: 'inline-block', background: '#ffd23f', color: INK, borderRadius: 10, padding: '2px 14px', fontSize: 30}}>{fmt(rope)} km</div>
    <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 20, opacity: 0.85}}>{rd?.unit}</div>
  </div>;
  // result badge
  const badge = it && itemActive && done && <div style={{position: 'absolute', left: GX + R - 40, top: GY + R - 60, transform: `rotate(-6deg) scale(${ease((f - it.s - g - 8) / 10)})`, background: laps >= 1 ? '#3ddc84' : '#ff9f1c', color: '#fff', fontFamily: TITLE, fontSize: 40, padding: '6px 18px', borderRadius: 12, border: `4px solid ${INK}`, WebkitTextStroke: `1.5px ${INK}`}}>{laps >= 1 ? `${lapsTxt(laps)} LAPS!` : `${Math.round(laps * 100)}% OF A LAP`}</div>;
  // quip
  const qe = it && it.quip && f - it.s > g * 0.6 && f - it.s < it.d + 30 && <div style={{position: 'absolute', left: 60, top: 700, display: 'flex', alignItems: 'center', gap: 16, opacity: ease((f - it.s - g * 0.6) / 10)}}>
    <div style={{transform: `translateY(${Math.sin(f / 6) * 4}px)`}}><BallImg c={it.c!} r={62} e={laps >= 1 ? 'laugh' : 'angry'} t={f} /></div>
    <div style={{background: '#fff', borderRadius: 22, border: `4px solid ${INK}`, padding: '10px 18px', fontFamily: FONT, fontWeight: 700, fontSize: 28, color: INK}}>{it.quip}</div>
  </div>;
  // special overlays
  const t = f - cur.s;
  let special: React.ReactNode = null;
  if (cur.kind === 'title') special = <div style={{position: 'absolute', left: 140, right: 140, top: 60, textAlign: 'center', fontFamily: TITLE, fontSize: 84, color: '#fff', WebkitTextStroke: `3px ${INK}`, transform: `scale(${0.8 + 0.2 * ease(t / 14)})`}}><Hi text={cur.text} /></div>;
  if (cur.card) { const [a, b, c] = cur.card.split('|'); special = <div style={{position: 'absolute', left: GX + R + 70, top: GY - 110, background: 'rgba(8,14,40,0.92)', border: '4px solid #ffd23f', borderRadius: 18, padding: '14px 30px', textAlign: 'center', color: '#fff', opacity: ease(t / 12)}}><div style={{fontFamily: FONT, fontWeight: 700, fontSize: 24, color: '#8fb6ff'}}>{a}</div><div style={{fontFamily: TITLE, fontSize: 92, lineHeight: 1}}>{fmt(EARTH * ease(t / 50) )}</div><div style={{fontFamily: TITLE, fontSize: 30, color: '#ffd23f'}}>{c}</div></div>; }
  if (cur.kind === 'round') special = <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
    <div style={{transform: `scale(${0.6 + 0.4 * ease(t / 12)}) rotate(-3deg)`, textAlign: 'center', opacity: 1 - cl((t - cur.d + 10) / 10)}}>
      <div style={{display: 'inline-block', background: '#e63946', color: '#fff', fontFamily: TITLE, fontSize: 48, padding: '4px 26px', borderRadius: 10}}>{cur.n === 6 ? 'FINAL ROUND' : `ROUND ${cur.n}`}</div>
      <div style={{fontFamily: TITLE, fontSize: 150, color: '#fff', WebkitTextStroke: `5px ${INK}`, lineHeight: 1}}>{cur.name}</div>
    </div></AbsoluteFill>;
  if (cur.kind === 'quiz') special = <div style={{position: 'absolute', left: GX + R + 40, top: 470, display: 'flex', gap: 22, alignItems: 'center'}}>
    {cur.opts!.map((c, i) => <div key={c} style={{textAlign: 'center', transform: `scale(${ease((t - i * 6) / 10)})`}}><img src={staticFile(`flags/${c}.svg`)} style={{width: 130, height: 98, borderRadius: 8, border: '4px solid #fff'}} /><div style={{fontFamily: TITLE, fontSize: 26, color: '#fff'}}>{NAME[c]}</div></div>)}
    <div style={{fontFamily: TITLE, fontSize: 120, color: '#ffd23f', WebkitTextStroke: `4px ${INK}`, width: 120, textAlign: 'center'}}>{Math.max(1, 5 - Math.floor(Math.max(0, t - (cur.d - 300)) / 60))}</div>
  </div>;
  if (cur.kind === 'vote') special = <div style={{position: 'absolute', left: GX + R + 60, top: GY - 140, textAlign: 'center'}}>
    <img src={staticFile(`flags/${cur.c}.svg`)} style={{width: 130, height: 98, borderRadius: 8, border: '4px solid #fff'}} />
    <div style={{fontFamily: TITLE, fontSize: 44, color: '#fff', WebkitTextStroke: `2px ${INK}`}}>{NAME[cur.c!]}</div>
    <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 28, color: '#ffd23f'}}>DOES IT MAKE THE LAP?</div>
    <div style={{display: 'flex', gap: 18, justifyContent: 'center', marginTop: 10}}>{['YES', 'NO'].map((y, i) => <div key={y} style={{fontFamily: TITLE, fontSize: 52, color: '#fff', background: i ? '#e63946' : '#2a9d5c', borderRadius: 14, padding: '4px 26px', border: `4px solid ${INK}`, transform: `scale(${1 + 0.08 * Math.sin((t + i * 15) / 6)})`}}>{y}</div>)}</div>
  </div>;
  if (cur.kind === 'like') special = <div style={{position: 'absolute', left: GX + R + 90, top: 340, textAlign: 'center', transform: `scale(${ease(t / 12)}) rotate(${Math.sin(t / 8) * 6}deg)`}}><div style={{fontSize: 170}}>👍</div><div style={{fontFamily: TITLE, fontSize: 64, color: '#fff', WebkitTextStroke: `3px ${INK}`}}>HIT LIKE!</div></div>;
  if (cur.kind === 'vs') special = <div style={{position: 'absolute', left: GX + R + 40, top: 360, display: 'flex', gap: 26, alignItems: 'center'}}>{[cur.a!, 'vs', cur.b!].map((c, i) => c === 'vs' ? <div key="vs" style={{fontFamily: TITLE, fontSize: 70, color: '#e63946', WebkitTextStroke: `3px #fff`}}>VS</div> : <div key={c} style={{textAlign: 'center', transform: `translateX(${(1 - ease(t / 14)) * (i ? 300 : -300)}px)`}}><img src={staticFile(`flags/${c}.svg`)} style={{width: 150, height: 112, borderRadius: 8, border: '4px solid #fff'}} /><div style={{fontFamily: TITLE, fontSize: 32, color: '#fff'}}>{NAME[c]}</div></div>)}</div>;
  if (cur.kind === 'answer') special = <div style={{position: 'absolute', left: GX + R + 50, top: 300, background: 'rgba(8,14,40,0.94)', border: '5px solid #ffd23f', borderRadius: 22, padding: '18px 40px', textAlign: 'center', transform: `scale(${ease(t / 12)})`}}>
    <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 30, color: '#8fb6ff'}}>THE ANSWER</div>
    <div style={{fontFamily: TITLE, fontSize: 130, color: '#ffd23f', lineHeight: 1}}>{cur.laps}</div>
    <div style={{fontFamily: TITLE, fontSize: 64, color: '#fff', lineHeight: 1}}>LAPS</div>
    <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 28, color: '#fff'}}>India, with its roads</div>
    <img src={staticFile('flags/in.svg')} style={{width: 90, height: 68, marginTop: 8, borderRadius: 6}} />
  </div>;
  const moonOn = cur.kind === 'moon' || cur.kind === 'sun';
  return <AbsoluteFill style={{background: 'radial-gradient(circle at 45% 48%, #1f5fb4 0%, #123d80 38%, #0a2350 75%, #071838 100%)', overflow: 'hidden'}}>
    <style>{`@font-face{font-family:Lilita;src:url(${staticFile('lilita.woff2')})}@font-face{font-family:Fredoka;font-weight:700;src:url(${staticFile('fredoka700.woff2')})}`}</style>
    {Array.from({length: 90}, (_, i) => <div key={i} style={{position: 'absolute', left: (i * 397) % W, top: (i * 211) % H, width: 2 + (i % 3), height: 2 + (i % 3), borderRadius: 3, background: '#fff', opacity: 0.25 + 0.5 * Math.abs(Math.sin(f / 50 + i))}} />)}
    <div style={{position: 'absolute', left: GX - R * 1.35, top: GY - R * 1.35, width: R * 2.7, height: R * 2.7, borderRadius: '50%', background: 'radial-gradient(circle, rgba(140,200,255,0.35) 55%, rgba(140,200,255,0) 72%)'}} />
    <div style={{position: 'absolute', inset: 0, transform: `translateY(${bob}px)`}}>
      {it && itemActive && <Rope c={it.c!} prog={prog} total={laps} layer="back" />}
      <Globe lon={lon} lat={lat} dim={dim} ok={texOk} />
      {it && itemActive && <Rope c={it.c!} prog={prog} total={laps} layer="front" />}
      <div style={{position: 'absolute', left: GX - 130, top: GY - 130}}><svg width={260} height={200} viewBox="-130 -100 260 200" style={{overflow: 'visible'}}><Eyes r={260} e={exprE} look={0} blink={(f % 230) < 7 ? 1 : 0} t={f} /></svg></div>
    </div>
    <div style={{position: 'absolute', left: 40, top: 34, textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 18, color: '#cfe0ff'}}><div style={{width: 60, height: 60, borderRadius: '50%', background: 'radial-gradient(circle at 35% 35%,#fff,#c9ccd6 60%,#9aa0b0)', margin: '0 auto 4px', boxShadow: moonOn ? '0 0 30px #fff' : undefined}} />THE MOON</div>
    {rd && f >= rd.s && <div style={{position: 'absolute', left: 130, top: 44, fontFamily: TITLE, fontSize: 30, color: '#fff', opacity: 0.9}}>{rd.n === 6 ? 'FINAL ROUND' : `ROUND ${rd.n}`} · {rd.name}</div>}
    {meter}{label}{badge}{qe}{special}
    {cur.kind === 'sun' && <div style={{position: 'absolute', right: -120, bottom: -120, width: 520, height: 520, borderRadius: '50%', background: 'radial-gradient(circle,#fff6a8,#ffb703 55%,#fb8500)', boxShadow: '0 0 120px #ffb703', transform: `scale(${ease(t / 20)})`}} />}
    {cur.kind !== 'title' && cur.kind !== 'round' && <Caption e={cur} f={f} />}
    {cur.kind === 'title' && <Caption e={{...cur, text: 'Going around the planet: *40,075 km*'}} f={f} />}
    {tl.audio && <Audio src={staticFile(tl.audio)} />}
  </AbsoluteFill>;
};
