import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, Easing, interpolate, spring} from 'remotion';
import G from './geo.json';
import TS from './timeline_short.json';
import BS from './beats_short.json';
import {FONTS, COL, hash, clamp, setBeats, beatK, downK} from './lib';
import {Terr, At, Label, Pin, Barrel, Ship, Soldier, usePath, longest} from './MapLayer';
import {FlagDefs, CountryChar, BigArrow, CurveArrow, Stamp, Fireworks, Sparkles, Smoke, CoinRain, Confetti} from './Fx';
import {Stage} from './Stage';
// @ts-ignore
import {rick} from './chars/rickall.js';

export const SW = 1080, SH = 1920, SFPS = 30;
const g: any = G;
const P = g.pts, C = g.cen;
const T: any = TS;
const SC: Record<string, any> = {}; T.scenes.forEach((s: any) => (SC[s.id] = s));
export const STOTAL: number = T.total;
const B: number[] = (BS as any).beats, D: number[] = (BS as any).down;

// ---------- tiempos (ajustados al beat) ----------
const snap = (f: number, tol = 6) => { let best = f, d = tol + 1; for (const b of B) { const e = Math.abs(b - f); if (e < d) { d = e; best = b; } if (b > f + tol) break; } return d <= tol ? best : f; };
const at = (id: string, sec = 0) => (sec > 0 ? snap(SC[id].start + Math.round(sec * SFPS)) : SC[id].start);
const end = (id: string) => SC[id].start + SC[id].dur;
const fr = (id: string, k: number) => SC[id].start + Math.round(SC[id].dur * k);
const wd = (id: string, w: string, n = 0) => { const hits = SC[id].words.filter(([x]: any) => x.toLowerCase().replace(/[^a-z0-9]/g, '').startsWith(w)); return snap(hits.length ? hits[Math.min(n, hits.length - 1)][1] : SC[id].start + 6); };
const lin = (f: number, a: number, b: number, v0 = 0, v1 = 1, e = Easing.bezier(0.45, 0, 0.2, 1)) => interpolate(f, [a, b], [v0, v1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
const pop = (f: number, t: number, damping = 10) => (f < t ? 0 : spring({frame: f - t, fps: SFPS, config: {damping, stiffness: 190, mass: 0.6}}));
const win = (f: number, a: number, b: number, fade = 6) => (f < a || f > b ? 0 : Math.min(1, (f - a) / fade, (b - f) / fade));

// ---------- cámara del mapa (curva continua, sin paradas) ----------
type K = [number, number, number, number];
let KS: K[] | null = null;
const keys = (): K[] => {
  const k: K[] = []; const add = (t: number, x: number, y: number, z: number) => k.push([t, x, y, z]);
  const N = P.neworleans, LPm = [1760, 2250];
  add(0, N[0] + 300, N[1] - 500, 0.55);
  add(at('h1', 0.9), N[0], N[1] - 60, 1.35);
  add(end('h1'), N[0] - 20, N[1] - 80, 1.5);
  add(at('h2', 0.5), 2250, 2200, 0.5);
  add(end('h2'), 2200, 2180, 0.54);
  add(at('h3', 0.6), N[0] + 150, N[1] - 260, 1.05);
  add(end('h3'), N[0] + 60, N[1] - 120, 1.3);
  add(at('h4', 0.6), C.hti[0] - 60, C.hti[1] - 80, 1.1);
  add(end('h4'), C.hti[0], C.hti[1] - 40, 1.35);
  add(fr('h6', 0.45), LPm[0], LPm[1], 0.6);
  add(end('h6'), LPm[0] - 20, LPm[1] - 20, 0.66);
  add(at('h7', 0.4), LPm[0] + 40, LPm[1] + 60, 0.62);
  add(end('h7'), LPm[0], LPm[1] + 40, 0.68);
  add(at('h8', 0.5), 2350, 2150, 0.46);
  add(at('h8b', 0.4), 1760, 2150, 0.6);
  add(end('h8b'), 1800, 2150, 0.64);
  add(end('h9') + 20, 2300, 2150, 0.5);
  return k.sort((a, b) => a[0] - b[0]);
};
const PUNCH = () => [at('h1', 0.9), wd('h2', 'doubled'), at('h3', 0.6), wd('h4', 'haiti'), wd('h6', 'louisiana'), wd('h7', 'fifteen'), wd('h7', 'three'), wd('h8', 'doubled'), wd('h8b', 'fifteen')];
let PN: number[] | null = null;
const cam = (f: number) => {
  KS = KS || keys(); PN = PN || PUNCH(); const k = KS;
  let x = k[0][1], y = k[0][2], z = k[0][3];
  if (f >= k[k.length - 1][0]) { const l = k[k.length - 1]; x = l[1]; y = l[2]; z = l[3]; }
  else if (f > k[0][0]) {
    let i = 0; while (i < k.length - 2 && f > k[i + 1][0]) i++;
    const p0 = k[Math.max(0, i - 1)], p1 = k[i], p2 = k[i + 1], p3 = k[Math.min(k.length - 1, i + 2)];
    const t = (f - p1[0]) / Math.max(1, p2[0] - p1[0]);
    const cr = (a: number, b: number, c: number, d: number) => 0.5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t);
    x = cr(p0[1], p1[1], p2[1], p3[1]); y = cr(p0[2], p1[2], p2[2], p3[2]); z = Math.exp(cr(Math.log(p0[3]), Math.log(p1[3]), Math.log(p2[3]), Math.log(p3[3])));
  }
  z *= 1 + 0.006 * downK(f, 7);
  for (const c of PN) if (f >= c - 4 && f < c + 36) z *= 1 + 0.07 * (f < c ? (f - c + 4) / 4 : Math.exp(-(f - c) / 9));
  return {x, y, z};
};
const toS = (p: number[], c: any) => [(p[0] - c.x) * c.z + SW / 2, (p[1] - c.y) * c.z + SH / 2];

// ---------- mapa ----------
const ShortMap: React.FC<{f: number}> = ({f}) => {
  const c = cam(f), z = c.z;
  const c0 = cam(Math.max(0, f - 1));
  const vel = Math.hypot((c.x - c0.x) * z, (c.y - c0.y) * z) + Math.abs(Math.log(c.z / c0.z)) * 1400;
  const mb = Math.min(7, Math.max(0, (vel - 14) / 9));
  const tx = SW / 2 - c.x * z, ty = SH / 2 - c.y * z;
  const miss = usePath(longest(g.riv.Mississippi)), ohio = usePath(longest(g.riv.Ohio)), tenn = usePath(longest(g.riv.Tennessee));
  const fleet = usePath(`M${C.hti[0] + 1700},${C.hti[1] - 700} Q${C.hti[0] + 900},${C.hti[1] - 500} ${C.hti[0] + 150},${C.hti[1] - 60}`);
  const tFr = fr('h6', 0.5), tBuy = at('h8', 0.1);
  const lpStage = f < tFr ? 'spain' : f < tBuy ? 'france' : 'us';
  const lpQ = f > at('h2') && f < end('h2') + 6;
  const lpLift = Math.max(win(f, at('h7', 0.2), end('h7'), 8), win(f, at('h2', 0.4), end('h2'), 8) * 0.6);
  const rivO = win(f, at('h3'), end('h3') + 6, 8);
  const usMood = f < at('h3') ? 'normal' : f < end('h3') ? 'happy' : f < at('h7') ? 'worried' : f < tBuy ? 'smug' : 'happy';
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#0c2c45'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: g.W, height: g.H, transformOrigin: '0 0', transform: `translate(${tx}px,${ty}px) scale(${z})`, filter: mb > 0.4 ? `blur(${mb / z}px)` : undefined}}>
        <Img src={staticFile('sat.jpg')} style={{position: 'absolute', width: g.W, height: g.H}} />
        <div style={{position: 'absolute', left: -1500 + f * 2.2, top: -400 + f * 0.5, width: g.W + 3000, height: g.H + 800, backgroundImage: `url(${staticFile('clouds.png')})`, backgroundSize: '3000px 1800px', opacity: 0.5, mixBlendMode: 'screen'}} />
        <svg width={g.W} height={g.H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
          <FlagDefs f={f} />
          <defs><pattern id="hatch" width={40} height={40} patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width={14} height={40} fill="#fff" opacity={0.18} /></pattern></defs>
          <Terr d={g.br} col={COL.br} light={COL.brL} o={1} z={z} flag="fl-uk" flagMix={0.35} />
          <Terr d={g.sp} col={COL.sp} light={COL.spL} o={1} z={z} flag="fl-es" flagMix={0.3} />
          <Terr d={g.org} col={COL.org} light="#d7dee2" o={0.8} z={z} hatch />
          <Terr d={g.hti} col={COL.hti} light="#8ff0b8" o={win(f, at('h4'), end('h4'), 8)} z={z} flag="fl-ht" flagMix={0.85} glow={0.4 + 0.4 * Math.sin(f / 4)} lift={win(f, wd('h4', 'haiti'), end('h4'), 6)} />
          {/* Luisiana: misterio -> España -> Francia -> EE. UU. */}
          {lpStage === 'spain' && <Terr d={g.lp} col={lpQ ? '#9fb3c8' : COL.sp} light="#ffffff" o={1} z={z} flag={lpQ ? undefined : 'fl-es'} flagMix={0.3} glow={lpQ ? 0.5 + 0.4 * Math.sin(f / 3) : 0} lift={lpLift} hatch={lpQ} />}
          {lpStage !== 'spain' && <Terr d={g.lp} col={COL.fr} light={COL.frL} o={1} z={z} flood={lin(f, tFr, tFr + 24)} fc={P.neworleans} flag="fl-fr" flagMix={win(f, tFr, at('h7'), 10)} lift={lpLift} glow={lpLift > 0 ? 0.5 + 0.4 * Math.sin(f / 4) : 0} />}
          {lpStage === 'us' && <Terr d={g.lp} col={COL.us} light={COL.usL} o={1} z={z} flood={lin(f, tBuy, tBuy + 26)} fc={P.stlouis} flag="fl-us" flagMix={0.9} inner={g.lpStates} glow={0.4 + 0.3 * Math.sin(f / 4)} />}
          <Terr d={g.us} col={COL.us} light={COL.usL} o={1} z={z} flag="fl-us" flagMix={Math.max(win(f, 0, at('h1', 1.2), 8) * 0.6, f > tBuy ? 0.9 : 0)} inner={g.usStates} />
          {/* ríos con barriles */}
          {rivO > 0 && <g opacity={rivO}>
            {[miss, ohio, tenn].map((r, i) => <path key={i} d={r.d} fill="none" stroke="#7fd8ff" strokeWidth={(i ? 8 : 11) / z} strokeLinecap="round" style={{filter: 'drop-shadow(0 0 6px #5cc8ff)'}} />)}
            {Array.from({length: 18}).map((_, i) => {
              const r = i % 3 === 0 ? ohio : i % 3 === 1 ? tenn : miss;
              let k = ((f - at('h3')) * (0.008 + hash(i) * 0.003) + hash(i + 9)) % 1; if (r === miss) k = 0.4 + k * 0.6;
              return <At key={i} p={r.pt(k)} z={z}><g transform={`rotate(${Math.sin(f / 6 + i) * 12})`}><Barrel s={1.2} /></g></At>;
            })}
          </g>}
          {/* flota francesa y caída del ejército */}
          {f > at('h4') && f < end('h4') && <>
            <path d={fleet.d} fill="none" stroke="#d6232c" strokeWidth={14 / z} strokeDasharray={`${fleet.L * lin(f, at('h4'), at('h4') + 30)} ${fleet.L}`} strokeLinecap="round" opacity={0.85} />
            {[0, 1, 2].map((i) => <At key={i} p={fleet.pt(lin(f, at('h4') + i * 4, at('h4') + 34))} z={z} s={1.6}><g transform={`translate(${i * 70 - 70},${i * 40})`}><Ship flag="fr" f={f + i * 7} dir={-1} /></g></At>)}
            {Array.from({length: 12}).map((_, i) => { const fall = lin(f, wd('h4', 'lost') + i * 2, wd('h4', 'lost') + i * 2 + 8);
              return <At key={'s' + i} p={[C.hti[0] - 100 + (i % 6) * 40, C.hti[1] - 40 + Math.floor(i / 6) * 34]} z={z} s={1.4}><Soldier f={f} seed={i} fall={fall} /></At>; })}
          </>}
          {/* países-personaje */}
          <At p={[C.us[0] + 20, C.us[1] - 60]} z={z}><CountryChar f={f} size={f > tBuy ? 290 : 240} mood={usMood as any} appear={at('h1', 0.3)} seed={1} hat="tricorn" L={f > tBuy ? 'up' : 'hip'} R={f > tBuy ? 'up' : f > at('h7') ? 'hold' : f > at('h3') ? 'point' : 'wave'} propR={f > at('h7') && f < tBuy ? 'money' : undefined} look={[-1, 0.3]} sweat={f > at('h4') && f < at('h7')} /></At>
          {lpStage === 'spain' && !lpQ && <At p={[1640, 2050]} z={z}><CountryChar f={f} size={220} mood="smug" appear={at('h3', 0.3)} seed={2} hat="crown" L="hip" R="hip" look={[1, 0]} /></At>}
          {lpQ && <At p={[1700, 2200]} z={z}><g transform={`scale(${pop(f, at('h2', 0.4)) * (1 + 0.08 * beatK(f))})`}><text textAnchor="middle" y={60} fontSize={300} fontFamily="Anton, Impact, sans-serif" fill="#fff" stroke="#111" strokeWidth={16} style={{paintOrder: 'stroke'}}>?</text></g></At>}
          {lpStage === 'france' && <At p={[1640, 2050]} z={z}><CountryChar f={f} size={240} mood={f > at('h7') ? 'greedy' : 'smug'} appear={tFr + 6} seed={4} hat="bicorne" L="hip" R={f > at('h7') ? 'hold' : 'point'} propR={f > at('h7') ? 'paper' : undefined} look={[1, 0]} talk={f < end('h6')} /></At>}
          {f > at('h4') && f < end('h4') && <At p={C.hti} z={z} s={0.75}><CountryChar f={f} size={240} mood="angry" appear={wd('h4', 'haiti')} seed={7} L="fist" R="up" propR="pitchfork" look={[1, 0]} /></At>}
          <At p={[2950, 1250]} z={z}><CountryChar f={f} size={220} mood={f > at('h5') && f < end('h5') ? 'angry' : 'smug'} appear={at('h2', 0.5)} seed={3} hat="crown" L="hip" R="wave" look={[0, 1]} /></At>
          {/* etiquetas */}
          <Label f={f} p={P.neworleans} z={z} t={at('h1', 1.0)} out={end('h1')} text="NEW ORLEANS" size={58} dy={86} />
          <Label f={f} p={P.neworleans} z={z} t={at('h3', 0.7)} out={end('h3')} text="NEW ORLEANS" size={54} dy={80} />
          <Label f={f} p={C.hti} z={z} t={wd('h4', 'haiti')} out={end('h4')} text="HAITI" size={60} dy={120} />
          <Label f={f} p={[1760, 2470]} z={z} t={wd('h6', 'louisiana')} out={end('h6')} text="ALL OF LOUISIANA" size={110} />
          {f > tBuy && Object.entries(g.future).map(([k, p]: any, i) => <Label key={k} f={f} p={p} z={z} t={wd('h8b', 'fifteen') + i * 2} out={end('h8b')} text={k} size={60} />)}
          <Pin f={f} p={P.neworleans} z={z} t={at('h1', 0.6)} out={end('h3')} />
        </svg>
      </div>
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,.5) 100%)'}} />
    </AbsoluteFill>
  );
};

// ---------- subtítulos palabra a palabra (estilo Short) ----------
const Captions: React.FC<{f: number}> = ({f}) => {
  // todas las palabras con su frame
  const all: {w: string; t: number; sid: string}[] = [];
  T.scenes.forEach((s: any) => s.words.forEach(([w, t]: any) => all.push({w, t, sid: s.id})));
  // grupos de hasta 3 palabras dentro de cada frase
  const groups: {ws: typeof all; a: number; b: number}[] = [];
  let cur: typeof all = [];
  all.forEach((x, i) => {
    cur.push(x);
    const nx = all[i + 1];
    const brk = !nx || nx.sid !== x.sid || cur.length >= 3 || /[.,?!]$/.test(x.w);
    if (brk) { groups.push({ws: cur, a: cur[0].t - 2, b: nx ? nx.t - 2 : cur[cur.length - 1].t + 30}); cur = []; }
  });
  const gr = groups.find((g) => f >= g.a && f < g.b);
  if (!gr || f > at('h9') - 2) return null;
  const big = (w: string) => /^\$|^\d|fifteen|million|doubled|one|all|haiti|napoleon|fast/i.test(w);
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: 1300, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '6px 22px'}}>
      {gr.ws.map((x, i) => {
        const on = f >= x.t - 1;
        const active = on && (i === gr.ws.length - 1 || f < gr.ws[i + 1].t - 1);
        const k = pop(f, x.t - 1, 9);
        const word = x.w.replace(/[.,]/g, '').toUpperCase();
        return <span key={i} style={{fontFamily: 'Mont, Montserrat, sans-serif', fontWeight: 900, fontSize: big(x.w) ? 112 : 96, lineHeight: 1.08, letterSpacing: -1,
          color: active ? '#FFD84A' : '#ffffff', opacity: on ? 1 : 0, transform: `scale(${on ? 0.7 + 0.3 * k + (active ? 0.06 : 0) : 0.7}) rotate(${active ? -2 : 0}deg)`, display: 'inline-block',
          WebkitTextStroke: '11px #000', paintOrder: 'stroke fill' as any, textShadow: '0 10px 0 rgba(0,0,0,.55), 0 0 30px rgba(0,0,0,.35)'}}>{word}</span>;
      })}
    </div>
  );
};

// ---------- títulos y HUD superiores ----------
const Top: React.FC<{f: number}> = ({f}) => {
  const st = (size: number, col = '#fff'): React.CSSProperties => ({fontFamily: 'Anton, Impact, sans-serif', fontSize: size, color: col, lineHeight: 1, letterSpacing: 1, WebkitTextStroke: `${size * 0.07}px #000`, paintOrder: 'stroke fill' as any, textShadow: `0 ${size * 0.08}px 0 rgba(0,0,0,.5)`});
  const Box: React.FC<{t: number; out: number; y?: number; children: any; rot?: number}> = ({t, out, y = 230, children, rot = -3}) => {
    const k = pop(f, t, 9); if (k <= 0.001 || f > out + 6) return null;
    const o = f > out ? lin(f, out, out + 6, 1, 0) : 1;
    return <div style={{position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', opacity: o, transform: `scale(${k * (1 + (f - t) * 0.0015) + 0.05 * beatK(f)}) rotate(${rot * (1 - k) }deg)`}}>{children}</div>;
  };
  const money = Math.round(lin(f, wd('h7', 'fifteen') - 4, wd('h7', 'dollars') + 6, 0, 15000000, Easing.out(Easing.cubic)));
  return (
    <>
      <Box t={0} out={end('h1') - 2} y={210}><div style={st(210, '#FFD84A')}>1803</div><div style={{...st(70), marginTop: 10}}>1 CITY</div></Box>
      <Box t={at('h2', 0.3)} out={end('h2')} y={230}><div style={st(150)}>DOUBLED?!</div></Box>
      <Box t={at('h4', 0.2)} out={end('h4')} y={220}><div style={st(110, '#ff5a4e')}>ARMY LOST</div></Box>
      <Box t={wd('h7', 'fifteen') - 4} out={end('h7')} y={220}><div style={st(150, '#7dff8a')}>${money.toLocaleString('en-US')}</div></Box>
      <Box t={wd('h8b', 'fifteen')} out={end('h8b')} y={220}><div style={st(150, '#FFD84A')}>15 STATES</div></Box>
      <Box t={wd('h7', 'three')} out={end('h7')} y={420} rot={4}><div style={{display: 'inline-block', background: '#7dff8a', border: '8px solid #000', borderRadius: 24, padding: '8px 34px', boxShadow: '0 10px 0 #000', fontFamily: 'Mont, sans-serif', fontWeight: 900, fontSize: 64, color: '#000'}}>&lt; 3¢ PER ACRE</div></Box>
      {f > at('h9') - 1 && <AbsoluteFill style={{background: `rgba(0,0,0,${lin(f, at('h9'), at('h9') + 8, 0, 0.45)})`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column'}}>
        <div style={{transform: `scale(${pop(f, at('h9'), 8) * (1 + 0.05 * beatK(f))}) rotate(-3deg)`, textAlign: 'center'}}>
          <div style={st(170)}>BEST DEAL</div><div style={st(170, '#FFD84A')}>IN HISTORY?</div>
          <div style={{...st(64), marginTop: 30}}>▼ COMMENT ▼</div></div>
      </AbsoluteFill>}
    </>
  );
};

// ---------- escenas con personajes (vertical) ----------
const NAP = {outfit: 'napoleon', hat: 'bicorne', hair: '#2a1d16'};
const TAL = {outfit: 'colonial', top: '#4a2a5a', vest: '#e8dcc0', hat: 'wig', hairStyle: 'queue', trimCol: '#e6e2d6'};
const LIV = {outfit: 'colonial', top: '#3e4f3a', vest: '#caa35c', hat: 'wig', hairStyle: 'queue'};
const idle = (f: number, seed: number, extra: any = {}) => {
  const sp = 14 + hash(seed) * 10, ph = hash(seed + 1) * 6, per = 80 + Math.floor(hash(seed + 2) * 70), b = (f + Math.floor(hash(seed + 3) * per)) % per;
  return {squash: Math.sin(f / sp + ph) * 0.014 + beatK(f + Math.floor(hash(seed) * 4), 3 + hash(seed) * 3) * 0.025, headTilt: Math.sin(f / (sp * 1.7) + ph) * 3, blink: b < 4, look: Math.sin(f / (sp * 2.3) + ph) * 0.3, ...extra};
};
const arm = (f: number, t: number, a: string, b: string, d = 6) => (f < t ? a : f > t + d ? b : {a, b, t: Easing.out(Easing.back(1.4))((f - t) / d)});
const Bubble: React.FC<{f: number; t: number; x: number; y: number; children: any; flip?: boolean}> = ({f, t, x, y, children, flip}) => {
  const p = pop(f, t, 9); if (p <= 0.001) return null;
  return (<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-100%) scale(${p * (1 + 0.04 * beatK(f))}) rotate(${flip ? 2 : -2}deg)`, transformOrigin: flip ? '80% 100%' : '20% 100%'}}>
    <div style={{background: '#fff', border: '8px solid #111', borderRadius: 50, padding: '22px 40px', boxShadow: '0 10px 0 rgba(0,0,0,.4)', display: 'flex', alignItems: 'center', gap: 18, fontFamily: 'Mont, sans-serif', fontWeight: 900, fontSize: 70, color: '#111', whiteSpace: 'nowrap'}}>{children}</div>
    <div style={{position: 'absolute', bottom: -40, [flip ? 'right' : 'left']: 70, width: 0, height: 0, borderLeft: '28px solid transparent', borderRight: '28px solid transparent', borderTop: '44px solid #111'}} /></div>);
};
const LA: React.FC<{s?: number; col?: string}> = ({s = 1, col = COL.fr}) => <svg width={170 * s} height={160 * s} viewBox={`${g.bb.lp[0]} ${g.bb.lp[1]} ${g.bb.lp[2] - g.bb.lp[0]} ${g.bb.lp[3] - g.bb.lp[1]}`}><path d={g.lp} fill={col} stroke="#111" strokeWidth={30} /></svg>;
const Swipe: React.FC<{f: number; a: number; b: number; children: any}> = ({f, a, b, children}) => {
  if (f < a || f > b) return null;
  const pin = lin(f, a, a + 8, 1, 0, Easing.out(Easing.cubic)), pout = lin(f, b - 8, b, 0, 1, Easing.in(Easing.cubic));
  const x = (pin - pout) * SW, bl = Math.max(pin, pout) > 0.02 && Math.max(pin, pout) < 0.98 ? 12 * Math.sin(Math.PI * Math.max(pin, pout)) : 0;
  return <AbsoluteFill style={{transform: `translateX(${x}px)`, filter: bl > 0.5 ? `blur(${bl}px)` : undefined}}>{children}</AbsoluteFill>;
};

export const ShortLP: React.FC = () => {
  const f = useCurrentFrame();
  setBeats(B, D);
  const a5 = at('h5'), b5 = end('h5') + 8, a6 = at('h6'), b6 = fr('h6', 0.5) + 8;
  const covered = (f > a5 + 9 && f < b5 - 9) || (f > a6 + 9 && f < b6 - 9);
  return (
    <AbsoluteFill style={{background: '#0c2c45'}}>
      <style>{FONTS}</style>
      {!covered && <ShortMap f={f} />}
      {/* Napoleón: guerra con Gran Bretaña, necesita dinero */}
      <Swipe f={f} a={a5} b={b5}>
        {(() => { const c = {x: 540, y: 1000 - lin(f, a5, b5, 0, 80), z: 1.25 + lin(f, a5, b5, 0, 0.18)}; const w = wd('h5', 'britain'), m = wd('h5', 'money');
          return <>
            <Stage vw={SW} vh={SH} f={f} set="palace" photo="ph/bg_palace.jpg" cam={c} actors={[{o: NAP, x: 540, y: 1560, s: 1.25, opts: idle(f, 3, {expr: f < w ? 'stern' : 'angry', L: arm(f, w, 'hip', 'up'), R: arm(f, w + 3, 'hip', 'up'), squash: f > w ? Math.abs(Math.sin(f / 4)) * -0.035 : 0})}]} />
            <Bubble f={f} t={w - 2} x={600} y={520}><span style={{color: '#c41b22'}}>WAR</span><span>vs</span><span style={{color: '#c41b22'}}>BRITAIN</span></Bubble>
            <Stamp f={f} t={m} out={b5} x={540} y={760} text="$$$" col="#1f9a3a" size={140} rot={-8} />
          </>; })()}
      </Swipe>
      {/* la oferta: Talleyrand y Livingston */}
      <Swipe f={f} a={a6} b={b6}>
        {(() => { const c = {x: 540, y: 1050, z: 1.0 + lin(f, a6, b6, 0, 0.25)}; const off = wd('h6', 'offer'), fg = wd('h6', 'forget');
          return <>
            <Stage vw={SW} vh={SH} f={f} set="salon" photo="ph/bg_salon.jpg" cam={c} actors={[
              {o: TAL, x: 290, y: 1600, s: 0.95, opts: idle(f, 11, {expr: 'sly', L: 'hip', R: arm(f, off, 'hang', 'point'), talk: f > off ? (Math.sin(f * 0.85) > 0 ? 0.8 : 0.3) : 0})},
              {o: LIV, x: 800, y: 1620, s: 0.95, flip: true, opts: idle(f, 12, {expr: f < fg ? 'neutral' : 'shock', L: f < fg ? 'hang' : 'up', R: f < fg ? 'hang' : 'up', squash: f > fg ? Math.sin(f / 3) * 0.025 : 0})},
            ]} />
            <Bubble f={f} t={off} x={420} y={760}><span>ALL of</span><LA s={0.8} /><span style={{color: '#1f9a3a'}}>$?</span></Bubble>
          </>; })()}
      </Swipe>
      <Top f={f} />
      {/* efectos de pantalla sobre el mapa */}
      {(() => { const c = cam(f); const lp = toS([1760, 2250], c), hti = toS(C.hti, c), us = toS(C.us, c), nola = toS(P.neworleans, c);
        return <>
          <BigArrow f={f} t={at('h1', 1.0)} out={end('h1')} x={nola[0] - 30} y={nola[1] - 40} ang={60} size={1.3} />
          <BigArrow f={f} t={at('h3', 1.2)} out={end('h3')} x={nola[0] - 30} y={nola[1] - 40} ang={60} size={1.3} col="#FFD84A" />
          <Smoke f={f} a={wd('h4', 'army')} b={end('h4')} x={hti[0]} y={hti[1] - 20} n={10} s={1.6} />
          <Stamp f={f} t={wd('h4', 'lost')} out={end('h4')} x={hti[0]} y={hti[1] + 230} text="DEFEATED" size={90} rot={-8} />
          <Sparkles f={f} a={wd('h7', 'fifteen')} b={end('h7')} x={540} y={300} r={420} n={14} />
          <CoinRain f={f} a={wd('h7', 'fifteen')} b={end('h7') - 8} w={SW} n={22} />
          <Stamp f={f} t={wd('h8', 'doubled')} out={end('h8') + 20} x={540} y={420} text="×2" col="#FFD84A" size={220} rot={-8} />
          {[0, 10, 20, 32, 46].map((d, i) => <Fireworks key={i} f={f} t={wd('h8', 'doubled') + d} x={180 + hash(i) * 720} y={380 + hash(i + 5) * 600} col={['#FFD84A', '#7fd3ff', '#ff5a5a', '#fff', '#FFD84A'][i]} r={300} />)}
          <Confetti f={f} t={wd('h8', 'doubled') + 4} w={SW} h={SH} n={60} />
        </>; })()}
      <Captions f={f} />
      {/* barra de progreso fina arriba (retención) */}
      <div style={{position: 'absolute', left: 0, top: 0, height: 10, width: `${(f / STOTAL) * 100}%`, background: '#FFD84A', boxShadow: '0 2px 6px rgba(0,0,0,.5)'}} />
    </AbsoluteFill>
  );
};
