import React, {useMemo} from 'react';
import {Img, staticFile, Easing} from 'remotion';
import G from './geo.json';
import {at, fr, end, wd, lin, pop, win, txt, Pill, COL, W, H, hash, clamp, SC, beatK, downK} from './lib';
import {FlagDefs, CountryChar, BigArrow, CurveArrow, Stamp, RevealTitle, YearRuler, Fireworks, Sparkles, Smoke, CoinRain, Mood, PhotoCard} from './Fx';

const g: any = G;
const P = g.pts, C = g.cen;
const NAMES: Record<string, string> = {AR: 'ARKANSAS', MO: 'MISSOURI', IA: 'IOWA', OK: 'OKLAHOMA', KS: 'KANSAS', NE: 'NEBRASKA', MN: 'MINNESOTA', ND: 'N. DAKOTA', SD: 'S. DAKOTA', MT: 'MONTANA', WY: 'WYOMING', CO: 'COLORADO', NM: 'N. MEXICO', TX: 'TEXAS', LA: 'LOUISIANA'};
const LPC = [1640, 2020];

// ===================== CÁMARA =====================
type K = [number, number, number, number];
const keys = (): K[] => {
  const k: K[] = [];
  const add = (t: number, x: number, y: number, z: number) => k.push([t, x, y, z]);
  add(0, 4300, 2300, 0.2);
  add(at('s01', 1.4), 2560, 2150, 0.6);
  add(at('s01', 2.6), 2300, 2150, 0.52);
  add(end('s01'), 2250, 2170, 0.58);
  add(at('s02', 0.5), 1760, 2180, 0.7);
  add(end('s02'), 1820, 2230, 0.8);
  add(at('s04', 0.4), 3000, 2140, 0.8);
  add(wd('s04', 'mississippi') - 10, 2800, 2200, 0.72);
  add(end('s04') - 4, 2560, 2250, 0.7);
  add(at('s05', 0.6), 2250, 1960, 0.44);
  add(end('s05'), 2150, 2050, 0.48);
  add(fr('s06', 0.5), 2700, 2350, 0.86);
  add(end('s06'), 2580, 2560, 1.0);
  add(at('s07', 1.0), P.neworleans[0] + 40, P.neworleans[1] - 120, 1.5);
  add(end('s07'), P.neworleans[0], P.neworleans[1] - 100, 1.62);
  add(at('s08', 0.9), 2300, 2350, 0.64);
  add(end('s08'), 2220, 2330, 0.6);
  add(fr('s09', 0.5), 1900, 2250, 0.56);
  add(end('s09'), 1860, 2220, 0.66);
  add(at('s11', 0.6), 2480, 2400, 0.98);
  add(end('s11'), 2440, 2390, 1.06);
  add(fr('s12', 0.52), 4400, 2050, 0.28);
  add(end('s12'), 5600, 1900, 0.32);
  add(at('s13', 1.4), C.hti[0] - 120, C.hti[1] - 60, 1.15);
  add(end('s13'), C.hti[0] - 40, C.hti[1] - 40, 1.35);
  add(at('s14', 0.8), 5300, 2750, 0.27);
  add(fr('s14', 0.32), C.hti[0] + 80, C.hti[1] - 30, 1.05);
  add(fr('s14', 0.5), C.hti[0], C.hti[1] - 20, 1.25);
  add(fr('s17', 0.45), 2000, 2350, 0.5);
  add(end('s17'), 1820, 2250, 0.62);
  add(at('s18', 0.4), 1780, 2220, 0.66);
  add(end('s18'), 1740, 2190, 0.74);
  add(at('s22', 0.6), 2360, 2160, 0.52);
  add(end('s22'), 2300, 2160, 0.58);
  add(at('s23', 0.7), 2100, 1950, 0.72);
  add(fr('s23', 0.7), 1500, 1800, 0.68);
  add(end('s23'), 1400, 1820, 0.62);
  add(at('s24', 1.6), 2600, 2150, 0.4);
  add(end('s25') + 30, 2600, 2150, 0.36);
  return k.sort((a, b) => a[0] - b[0]);
};
const PUNCH = () => [at('s01', 1.4), wd('s01', 'doubled'), wd('s02', 'eight'), at('s04', 0.4), wd('s05', 'british'), wd('s05', 'louisiana'), at('s07', 0.7), wd('s09', 'france'), wd('s11', 'shut'), wd('s13', 'haiti'), fr('s14', 0.32), wd('s18', 'fifteen'), wd('s22', 'doubled'), wd('s23', 'pacific')];
let KEYS: K[] | null = null, PN: number[] | null = null;
export const camAt = (f: number) => {
  KEYS = KEYS || keys(); PN = PN || PUNCH();
  const k = KEYS;
  // Catmull-Rom: la cámara pasa por todas las claves sin pararse nunca
  let x = k[0][1], y = k[0][2], z = k[0][3];
  if (f >= k[k.length - 1][0]) { const l = k[k.length - 1]; x = l[1]; y = l[2]; z = l[3]; }
  else if (f > k[0][0]) {
    let i = 0; while (i < k.length - 2 && f > k[i + 1][0]) i++;
    const p0 = k[Math.max(0, i - 1)], p1 = k[i], p2 = k[i + 1], p3 = k[Math.min(k.length - 1, i + 2)];
    const t = (f - p1[0]) / Math.max(1, p2[0] - p1[0]);
    const cr = (a: number, b: number, c: number, d: number) => 0.5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t);
    x = cr(p0[1], p1[1], p2[1], p3[1]); y = cr(p0[2], p1[2], p2[2], p3[2]);
    z = Math.exp(cr(Math.log(p0[3]), Math.log(p1[3]), Math.log(p2[3]), Math.log(p3[3])));
  }
  // empuje lento constante + pulso en cada beat y compás
  // acercamiento lento y constante (sin temblores) + pulso sutil en el primer tiempo del compás
  z *= 1 + 0.0035 * downK(f, 7);
  for (const c of PN) if (f >= c - 4 && f < c + 36) z *= 1 + 0.05 * (f < c ? (f - c + 4) / 4 : Math.exp(-(f - c) / 9));
  return {x, y, z};
};
export const toScr = (p: number[], cam: {x: number; y: number; z: number}) => [(p[0] - cam.x) * cam.z + W / 2, (p[1] - cam.y) * cam.z + H / 2];

const parchK = (f: number) => {
  const w: [number, number][] = [[at('s04') - 2, end('s11') + 6], [fr('s17', 0.45) - 4, end('s18') + 4]];
  return w.reduce((m, [a, b]) => Math.max(m, f < a || f > b ? 0 : Math.min(1, (f - a) / 12, (b - f) / 12)), 0);
};

export const usePath = (d: string) => useMemo(() => {
  const el = document.createElementNS('http://www.w3.org/2000/svg', 'path'); el.setAttribute('d', d);
  const L = el.getTotalLength(); return {d, L, pt: (k: number) => { const p = el.getPointAtLength(clamp(k) * L); return [p.x, p.y]; }};
}, [d]);
export const longest = (s: string) => s.split('M').filter(Boolean).map((x) => 'M' + x).sort((a, b) => b.length - a.length)[0];

export const Terr: React.FC<{d: string; col: string; light: string; o: number; flood?: number; fc?: number[]; z: number; flag?: string; flagMix?: number; lift?: number; glow?: number; hatch?: boolean; inner?: string}> = ({d, col, light, o, flood = 1, fc = [0, 0], z, flag, flagMix = 0, lift = 0, glow = 0, hatch, inner}) => {
  if (o <= 0.001) return null;
  const id = useMemo(() => 'c' + Math.floor(hash(d.length + col.length) * 1e9), [d, col]);
  const L = lift * 26 / z;
  return (
    <g opacity={o}>
      {flood < 1 && <defs><clipPath id={id}><circle cx={fc[0]} cy={fc[1]} r={flood * 2800} /></clipPath></defs>}
      <g clipPath={flood < 1 ? `url(#${id})` : undefined}>
        {lift > 0.01 && <>
          <path d={d} fill="#000" opacity={0.35 * lift} transform={`translate(${14 / z},${L + 18 / z})`} filter="url(#soft)" />
          {[6, 5, 4, 3, 2, 1].map((i) => <path key={i} d={d} fill={col} opacity={0.9} transform={`translate(0,${-L + (L * i) / 6})`} style={{filter: 'brightness(0.55)'}} />)}
        </>}
        <g transform={lift > 0.01 ? `translate(0,${-L})` : undefined}>
          <path d={d} fill={col} fillOpacity={0.72} stroke={light} strokeWidth={3.4 / z} strokeLinejoin="round" />
          {flag && flagMix > 0.01 && <><path d={d} fill={`url(#${flag})`} opacity={flagMix * 0.92} /><path d={d} fill="url(#wave)" opacity={flagMix} /></>}
          {inner && <path d={inner} fill="none" stroke="#fff" strokeOpacity={0.45} strokeWidth={1.6 / z} strokeLinejoin="round" />}
          {hatch && <path d={d} fill="url(#hatch)" />}
          {glow > 0 && <path d={d} fill="none" stroke="#fff" strokeOpacity={glow} strokeWidth={10 / z} strokeLinejoin="round" style={{filter: 'blur(4px)'}} />}
          {glow > 0 && <path d={d} fill="none" stroke="#fff" strokeOpacity={glow} strokeWidth={3 / z} strokeLinejoin="round" />}
        </g>
      </g>
    </g>
  );
};
export const At: React.FC<{p: number[]; z: number; children: any; s?: number}> = ({p, z, children, s = 1}) => <g transform={`translate(${p[0]},${p[1]}) scale(${s / z})`}>{children}</g>;

export const Label: React.FC<{f: number; p: number[]; z: number; t: number; out?: number; text: string; size?: number; sub?: string; dy?: number; color?: string}> = ({f, p, z, t, out = 1e9, text, size = 34, sub, dy = 0, color = '#fff'}) => {
  if (f < t || f > out + 8) return null;
  const o = f > out ? lin(f, out, out + 8, 1, 0) : 1;
  const st = {fontFamily: 'PF, Georgia, serif', fontWeight: 900, paintOrder: 'stroke', stroke: '#111', strokeLinejoin: 'round'} as any;
  const grow = 1 + (f - t) * 0.0012;
  const letters = text.split('');
  const cwf = (c: string) => (c === ' ' ? 0.34 : c === 'I' || c === '.' || c === "'" ? 0.42 : 'MW'.includes(c) ? 0.98 : c === '&' ? 0.8 : /[0-9]/.test(c) ? 0.62 : /[a-z]/.test(c) ? 0.56 : 0.74) * size;
  const ws = letters.map(cwf), tot = ws.reduce((a, b) => a + b, 0);
  const xs = ws.map((w, i) => ws.slice(0, i).reduce((a, b) => a + b, 0) + w / 2 - tot / 2);
  const n = letters.length;
  return (
    <At p={p} z={z}>
      <g transform={`translate(0,${dy}) scale(${grow})`} opacity={o}>
        {letters.map((c, i) => { const k = lin(f, t + i * 1.1, t + i * 1.1 + 8, 0, 1, Easing.out(Easing.back(1.8))); return <text key={i} x={xs[i]} y={(1 - k) * 24} textAnchor="middle" fontSize={size} fill={color} strokeWidth={size * 0.16} style={st} opacity={clamp(k * 1.4)}>{c}</text>; })}
        {sub && <text textAnchor="middle" y={size * 0.88} fontSize={size * 0.5} fill={COL.gold} strokeWidth={size * 0.1} style={st} opacity={lin(f, t + 8, t + 16)}>{sub}</text>}
      </g>
    </At>
  );
};
export const Pin: React.FC<{f: number; p: number[]; z: number; t: number; out?: number; col?: string}> = ({f, p, z, t, out = 1e9, col = '#e02424'}) => {
  const k = pop(f, t, 8) * (f > out ? lin(f, out, out + 8, 1, 0) : 1);
  if (k <= 0.001) return null;
  const ring = ((f - t) % 36) / 36;
  return (
    <At p={p} z={z}>
      <circle r={16 + ring * 46} fill="none" stroke={col} strokeWidth={5} opacity={(1 - ring) * k} />
      <g transform={`scale(${k}) translate(0,${-(1 - k) * 50})`}><circle r={19} fill="#fff" stroke={col} strokeWidth={9} /><circle r={7} fill={col} /></g>
    </At>
  );
};
export const Barrel: React.FC<{s?: number}> = ({s = 1}) => (
  <g transform={`scale(${s})`}><rect x={-14} y={-17} width={28} height={34} rx={10} fill="#9a6232" stroke="#2a1608" strokeWidth={4} /><path d="M-13,-7 H13 M-13,7 H13" stroke="#2a1608" strokeWidth={3.5} /></g>
);
export const Ship: React.FC<{flag: 'us' | 'fr'; s?: number; f: number; dir?: number}> = ({flag, s = 1, f, dir = 1}) => (
  <g transform={`scale(${s * dir},${s}) rotate(${Math.sin(f / 7) * 4})`}>
    {[0, 1, 2].map((i) => <path key={i} d={`M${-50 - i * 26},${30 + i * 6} L${-90 - i * 30},${24 + i * 14}`} stroke="#fff" strokeWidth={4} opacity={0.6 - i * 0.18} strokeLinecap="round" />)}
    <path d="M-50,8 L50,8 L36,30 L-38,30 Z" fill="#6b3d1f" stroke="#1a0d05" strokeWidth={4.5} strokeLinejoin="round" />
    <path d="M-4,6 V-64 M24,6 V-44" stroke="#1a0d05" strokeWidth={4.5} />
    <path d="M-2,-60 Q30,-34 -2,-6 Z" fill="#f4efe3" stroke="#1a0d05" strokeWidth={4} /><path d="M26,-40 Q46,-22 26,-4 Z" fill="#f4efe3" stroke="#1a0d05" strokeWidth={4} />
    <path d="M-8,-54 Q-36,-30 -8,-8 Z" fill="#ebe4d2" stroke="#1a0d05" strokeWidth={4} />
    <rect x={-4} y={-82} width={30} height={18} fill={`url(#${flag === 'us' ? 'fl-us' : 'fl-fr'})`} stroke="#111" strokeWidth={2.5} />
  </g>
);
export const Soldier: React.FC<{f: number; seed: number; fall: number; col?: string}> = ({f, seed, fall, col = '#2b3f8f'}) => (
  <g transform={`rotate(${fall * 85}) translate(0,${Math.abs(Math.sin(f / 3 + seed)) * -4 * (1 - fall)})`}>
    <rect x={-9} y={-4} width={18} height={26} rx={6} fill={col} stroke="#111" strokeWidth={3} />
    <circle cy={-14} r={11} fill="#f8f6f2" stroke="#111" strokeWidth={3} />
    <path d="M-15,-20 Q0,-36 15,-20 Z" fill="#17161b" stroke="#111" strokeWidth={2.5} />
    <path d="M10,0 L18,-30" stroke="#5a3a1a" strokeWidth={3.5} />
    {fall > 0.5 && <path d="M-6,-16 l4,4 m0,-4 l-4,4 M2,-16 l4,4 m0,-4 l-4,4" stroke="#111" strokeWidth={1.8} />}
  </g>
);

export const MapLayer: React.FC<{f: number}> = ({f}) => {
  const cam = camAt(f);
  const z = cam.z;
  const tx = W / 2 - cam.x * z, ty = H / 2 - cam.y * z;
  const pk = parchK(f);
  // desenfoque de movimiento según la velocidad de cámara (px de pantalla por fotograma)
  const c0 = camAt(Math.max(0, f - 1));
  const vel = Math.hypot((cam.x - c0.x) * z, (cam.y - c0.y) * z) + Math.abs(Math.log(cam.z / c0.z)) * 1400;
  const mblur = Math.min(7, Math.max(0, (vel - 12) / 9));

  const tRewind = at('s04'), tSpain = at('s05', 0.3), tBr = wd('s05', 'british'), tFr = fr('s09', 0.55), tBuy = at('s22', 0.2);
  const hook = f < tRewind;
  const lpFloodFr = lin(f, tFr, tFr + 30), lpFloodUs = lin(f, tBuy, tBuy + 40);
  const spO = hook ? 0 : lin(f, tSpain, tSpain + 12);
  const brO = hook ? 0 : lin(f, tBr, tBr + 12);
  const flagWin = (a: number, b: number) => win(f, a, b, 10);
  const lpLift = Math.max(win(f, wd('s02', 'eight') - 4, end('s02') - 2, 10), win(f, at('s18', 0.3), end('s18'), 10), win(f, fr('s17', 0.6), end('s17'), 8));
  const lpGlow = lpLift > 0 ? 0.55 + 0.4 * Math.sin(f / 4) : 0;
  const nolaGlow = f > at('s07') && f < end('s07') ? 0.6 + 0.4 * Math.sin(f / 4) : 0;

  const miss = usePath(longest(g.riv.Mississippi)), ohio = usePath(longest(g.riv.Ohio)), tenn = usePath(longest(g.riv.Tennessee));
  const lc = usePath('M' + g.lc.map((p: number[]) => p.join(',')).join('L'));
  const atl = usePath(`M${P.cape[0]},${P.cape[1]} C${P.cape[0] + 1400},${P.cape[1] - 900} ${P.paris[0] - 2200},${P.paris[1] - 500} ${P.paris[0] - 380},${P.paris[1] + 40}`);
  const fleet = usePath(`M${P.paris[0] - 500},${P.paris[1] + 500} C${P.paris[0] - 2500},${P.paris[1] + 1900} ${C.hti[0] + 1600},${C.hti[1] - 200} ${C.hti[0] + 200},${C.hti[1] - 60}`);
  const rivO = win(f, fr('s06', 0.45), end('s07') + 10, 10);

  const usMood: Mood = f < at('s04') ? 'happy' : f < tFr ? 'normal' : f < at('s11') ? 'shock' : f < end('s11') ? 'angry' : f < at('s18') ? 'worried' : f < tBuy ? 'smug' : 'happy';
  const usArms: [any, any, any] = f < at('s04') ? ['up', 'wave', undefined] : f < at('s11') ? ['hip', f > tFr ? 'shrug' : 'down', undefined] : f < end('s11') ? ['hip', 'fist', undefined] : f < at('s22') ? ['down', 'hold', 'money'] : ['up', 'up', undefined];

  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: '#0c2c45'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: g.W, height: g.H, transformOrigin: '0 0', transform: `translate(${tx}px,${ty}px) scale(${z})`, filter: mblur > 0.4 ? `blur(${mblur / z}px)` : undefined}}>
        {pk < 1 && <Img src={staticFile('sat.jpg')} style={{position: 'absolute', width: g.W, height: g.H}} />}
        {pk > 0 && <Img src={staticFile('parch.jpg')} style={{position: 'absolute', width: g.W, height: g.H, opacity: pk}} />}
        {pk < 1 && <div style={{position: 'absolute', left: -1500 + f * 1.6, top: -400 + f * 0.35, width: g.W + 3000, height: g.H + 800, backgroundImage: `url(${staticFile('clouds.png')})`, backgroundSize: '3000px 1800px', opacity: 0.5 * (1 - pk), mixBlendMode: 'screen'}} />}
        {pk < 1 && <div style={{position: 'absolute', left: -1500 + f * 1.6 + 60, top: -400 + f * 0.35 + 90, width: g.W + 3000, height: g.H + 800, backgroundImage: `url(${staticFile('clouds.png')})`, backgroundSize: '3000px 1800px', opacity: 0.18 * (1 - pk), filter: 'brightness(0)'}} />}
        <svg width={g.W} height={g.H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
          <FlagDefs f={f} />
          <defs><pattern id="hatch" width={40} height={40} patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width={14} height={40} fill="#fff" opacity={0.18} /></pattern></defs>
          <Terr d={g.fr} col={COL.fr} light={COL.frL} o={win(f, at('s12'), end('s14'), 12)} z={z} flag="fl-fr" flagMix={0.8} />
          <Terr d={g.gb} col={COL.br} light={COL.brL} o={win(f, at('s12'), end('s14'), 12)} z={z} flag="fl-uk" flagMix={0.8} />
          <Terr d={g.es} col={COL.sp} light={COL.spL} o={win(f, at('s12'), end('s14'), 12)} z={z} flag="fl-es" flagMix={0.8} />
          <Terr d={g.hti} col={COL.hti} light="#8ff0b8" o={win(f, at('s13'), end('s14'), 10)} z={z} flag="fl-ht" flagMix={0.85} lift={win(f, wd('s13', 'haiti'), end('s13'), 8)} glow={f > at('s13') && f < end('s14') ? 0.4 + 0.4 * Math.sin(f / 4) : 0} />
          <Terr d={g.br} col={COL.br} light={COL.brL} o={brO} z={z} flood={lin(f, tBr, tBr + 26)} fc={[2600, 1500]} flag="fl-uk" flagMix={flagWin(tBr, tBr + 75)} />
          <Terr d={g.sp} col={COL.sp} light={COL.spL} o={spO} z={z} flood={lin(f, tSpain, tSpain + 30)} fc={[1500, 2800]} flag="fl-es" flagMix={flagWin(tSpain + 10, tSpain + 80)} />
          <Terr d={g.org} col={COL.org} light="#d7dee2" o={spO * 0.8} z={z} hatch />
          {hook ? <Terr d={g.lp} col="#5fa8ff" light="#ffffff" o={1} z={z} flood={lin(f, at('s01', 2.3), at('s01', 4.6))} fc={P.stlouis} glow={f > at('s01', 2.3) ? 0.55 + 0.35 * Math.sin(f / 5) : lpGlow} lift={lpLift} inner={f > at('s02') ? g.lpStates : undefined} />
            : <>
              <Terr d={g.lp} col={COL.sp} light={COL.spL} o={spO * (f < tFr + 32 ? 1 : 0)} z={z} flood={lin(f, tSpain, tSpain + 30)} fc={[1500, 2800]} flag="fl-es" flagMix={flagWin(tSpain + 10, tSpain + 80)} />
              <Terr d={g.lp} col={COL.fr} light={COL.frL} o={f >= tFr && f < tBuy + 42 ? 1 : 0} z={z} flood={lpFloodFr} fc={P.neworleans} flag="fl-fr" flagMix={flagWin(tFr, tFr + 80)} lift={lpLift} glow={lpGlow} />
              <Terr d={g.lp} col={COL.us} light={COL.usL} o={f >= tBuy ? 1 : 0} z={z} flood={lpFloodUs} fc={P.stlouis} flag="fl-us" flagMix={win(f, tBuy + 10, end('s22'), 14)} inner={g.lpStates} glow={win(f, tBuy, end('s22'), 10) * (0.4 + 0.3 * Math.sin(f / 4))} />
            </>}
          <Terr d={g.us} col={COL.us} light={COL.usL} o={1} z={z} flood={f < tRewind ? lin(f, 2, 26) : lin(f, tRewind + 4, tRewind + 30)} fc={P.washington} flag="fl-us" flagMix={Math.max(win(f, 0, at('s01', 2.2), 12), win(f, at('s04', 0.4), at('s04', 2.6), 10), win(f, tBuy + 10, end('s22'), 14))} inner={g.usStates} glow={win(f, at('s04'), at('s04', 2.4), 6) * 0.6} />

          {f > tRewind && f < end('s05') && <path d={miss.d} fill="none" stroke="#ffd34d" strokeWidth={10 / z} strokeDasharray={`${miss.L}`} strokeDashoffset={miss.L * (1 - lin(f, wd('s04', 'mississippi') - 6, wd('s04', 'mississippi') + 26))} style={{filter: 'drop-shadow(0 0 8px #ffcf40)'}} strokeLinecap="round" />}
          {rivO > 0 && <g opacity={rivO}>
            {[miss, ohio, tenn].map((r, i) => <path key={i} d={r.d} fill="none" stroke="#7fd8ff" strokeWidth={(i ? 7 : 10) / z} strokeLinecap="round" style={{filter: 'drop-shadow(0 0 6px #5cc8ff)'}} />)}
            {Array.from({length: 22}).map((_, i) => {
              const r = i % 3 === 0 ? ohio : i % 3 === 1 ? tenn : miss;
              let k = ((f - fr('s06', 0.45)) * (0.005 + hash(i) * 0.002) + hash(i + 9)) % 1;
              if (r === miss) k = 0.35 + k * 0.65;
              const pt = r.pt(k);
              const toN = f > at('s07') ? lin(f, at('s07') + i * 2, at('s07') + 26 + i * 2) : 0;
              const p2 = [pt[0] + (P.neworleans[0] - pt[0]) * toN, pt[1] + (P.neworleans[1] - pt[1]) * toN];
              return <At key={i} p={p2} z={z}><g opacity={1 - toN * 0.9} transform={`rotate(${Math.sin(f / 6 + i) * 10})`}><Barrel s={1.05} /></g></At>;
            })}
          </g>}
          {nolaGlow > 0 && <At p={P.neworleans} z={z}><circle r={90} fill="#ffd34d" opacity={nolaGlow * 0.35} style={{filter: 'blur(14px)'}} /></At>}
          {f > at('s11') && f < end('s11') && Array.from({length: 18}).map((_, i) => {
            const t0 = at('s11') + 6 + i * 4, k = pop(f, t0, 10);
            const p = [P.neworleans[0] - 140 + (i % 6) * 26, P.neworleans[1] - 160 - Math.floor(i / 6) * 30 - (1 - k) * 90];
            return <At key={i} p={p} z={z}><g opacity={clamp(k * 2)}><Barrel s={0.85} /></g></At>;
          })}
          {f > fr('s12', 0.5) && f < end('s12') + 4 && (() => { const k = lin(f, fr('s12', 0.52), end('s12') - 4, 0, 1, Easing.inOut(Easing.quad)); const p = atl.pt(k);
            return <><path d={atl.d} fill="none" stroke="#fff" strokeWidth={6 / z} strokeDasharray={`${20 / z} ${14 / z}`} strokeDashoffset={-f * 2 / z} opacity={0.85} strokeLinecap="round" />
              <At p={p} z={z} s={2.3}><Ship flag="us" f={f} /></At></>; })()}
          {f > at('s14') && f < fr('s14', 0.34) && <path d={fleet.d} fill="none" stroke="#d6232c" strokeWidth={14 / z} strokeDasharray={`${fleet.L * lin(f, at('s14'), fr('s14', 0.28))} ${fleet.L}`} strokeLinecap="round" opacity={0.85} style={{filter: 'drop-shadow(0 3px 3px #000)'}} />}
          {f > at('s14') && f < fr('s14', 0.34) && [0, 1, 2, 3, 4].map((i) => { const k = lin(f, at('s14') + i * 5, fr('s14', 0.3)); const p = fleet.pt(k);
            return <At key={i} p={[p[0] + (i % 2) * 140 - 70, p[1] + i * 60 - 120]} z={z} s={1.9}><Ship flag="fr" f={f + i * 9} dir={-1} /></At>; })}
          {f > fr('s14', 0.3) && f < fr('s14', 0.52) && Array.from({length: 14}).map((_, i) => {
            const t0 = fr('s14', 0.3) + i * 2, k = lin(f, t0, t0 + 40);
            const fall = lin(f, wd('s14', 'fever') + i * 2, wd('s14', 'fever') + i * 2 + 8);
            const p = [C.hti[0] + 160 - k * 120 + (i % 5) * 22, C.hti[1] - 60 + Math.floor(i / 5) * 24];
            return <At key={i} p={p} z={z} s={1.3}><Soldier f={f} seed={i} fall={fall} /></At>;
          })}
          {f > fr('s14', 0.32) && f < fr('s14', 0.52) && Array.from({length: 6}).map((_, i) => { const t0 = fr('s14', 0.33) + i * 6, k = (f - t0) / 18;
            return k > 0 && k < 1 ? <At key={i} p={[C.hti[0] - 80 + hash(i) * 200, C.hti[1] - 70 + hash(i + 3) * 80]} z={z}><circle r={20 + k * 60} fill="#ffb020" opacity={(1 - k) * 0.8} /><circle r={10 + k * 40} fill="#fff3b0" opacity={1 - k} /></At> : null; })}
          {f > at('s23') && f < end('s24') && (() => { const k = lin(f, at('s23', 0.4), end('s23') - 10, 0, 1, Easing.inOut(Easing.quad)); const p = lc.pt(k);
            return <><path d={lc.d} fill="none" stroke="#111" strokeWidth={12 / z} strokeDasharray={`${lc.L * k} ${lc.L}`} strokeLinecap="round" strokeLinejoin="round" opacity={0.5} />
              <path d={lc.d} fill="none" stroke="#fff" strokeWidth={7 / z} strokeDasharray={`${lc.L * k} ${lc.L}`} strokeLinecap="round" strokeLinejoin="round" />
              {[0.15, 0.4, 0.62, 0.85].map((q, i) => k > q ? <At key={i} p={lc.pt(q)} z={z}><g transform={`scale(${pop(f, at('s23', 0.4) + q * (SC.s23.dur - 22), 9)})`}><circle r={11} fill="#e0402c" stroke="#fff" strokeWidth={4} /></g></At> : null)}
              <At p={p} z={z} s={2.4}><g transform={`translate(0,${-14 - Math.abs(Math.sin(f / 3)) * 8})`}><circle r={16} fill="#f8f6f2" stroke="#2e211d" strokeWidth={5} /><circle cx={-5} cy={-2} r={2.6} fill="#2b1f1c" /><circle cx={5} cy={-2} r={2.6} fill="#2b1f1c" /><path d="M-18,-10 Q0,-34 18,-10 Z" fill="#6b4a2a" stroke="#2e211d" strokeWidth={4} /></g>
                <g transform={`translate(26,${-8 - Math.abs(Math.sin(f / 3 + 1)) * 8})`}><circle r={14} fill="#f8f6f2" stroke="#2e211d" strokeWidth={5} /><circle cx={-4} cy={-2} r={2.4} fill="#2b1f1c" /><circle cx={4} cy={-2} r={2.4} fill="#2b1f1c" /><path d="M-16,-8 Q0,-28 16,-8 Z" fill="#3a3a3a" stroke="#2e211d" strokeWidth={4} /></g></At></>; })()}

          <At p={[C.us[0] + 40, C.us[1] - 40]} z={z}>
            <CountryChar f={f} size={f > tBuy ? 250 : 205} mood={usMood} appear={at('s01', 0.6)} seed={1} hat="tricorn" L={usArms[0]} R={usArms[1]} propR={usArms[2]} look={f > at('s05') && f < end('s11') ? [-1, 0] : [0, 0]} sweat={f > at('s20') && f < at('s22')} />
          </At>
          {!hook && f < tFr + 8 && <At p={LPC} z={z}><CountryChar f={f} size={200} mood={f > at('s08') && f < end('s08') ? 'happy' : f > fr('s09', 0.5) ? 'sad' : 'smug'} appear={tSpain + 10} seed={2} hat="crown" L={f > at('s08') ? 'wave' : 'hip'} R={f > fr('s09', 0.5) ? 'hold' : 'hip'} propR={f > fr('s09', 0.5) ? 'key' : undefined} look={[1, 0]} /></At>}
          {!hook && f > tFr && <At p={[1380, 2950]} z={z}><CountryChar f={f} size={190} mood="worried" appear={tFr + 10} seed={5} hat="crown" L="down" R="shrug" look={[1, -0.5]} /></At>}
          {!hook && <At p={[3080, 1400]} z={z}><CountryChar f={f} size={200} mood="smug" appear={tBr + 8} seed={3} hat="crown" L="hip" R={f > tBr + 20 ? 'wave' : 'hip'} look={[0, 1]} /></At>}
          {f >= tFr && f < tBuy + 30 && <At p={LPC} z={z}><CountryChar f={f} size={215} mood={f > at('s18') ? 'greedy' : f > at('s11') ? 'smug' : 'happy'} appear={tFr + 8} seed={4} hat="bicorne" L="hip" R={f > at('s18') ? 'hold' : 'point'} propR={f > at('s18') ? 'paper' : undefined} look={[1, 0]} /></At>}
          {f > at('s12') && f < end('s14') && <At p={C.fr} z={z}><CountryChar f={f} size={200} mood={f > at('s14') ? 'angry' : 'smug'} appear={at('s12')} seed={6} hat="bicorne" L={f > at('s14') ? 'fist' : 'hip'} R={f > at('s14') ? 'point' : 'hip'} look={[-1, 0]} /></At>}
          {f > at('s12') && f < end('s14') && <At p={g.cen.gb} z={z} s={0.8}><CountryChar f={f} size={190} mood={f > at('s14') ? 'angry' : 'smug'} appear={at('s12') + 8} seed={8} hat="crown" L="hip" R={f > at('s14') ? 'fist' : 'hip'} look={[-1, 0.5]} /></At>}
          {f > at('s13') && f < end('s14') && <At p={C.hti} z={z} s={0.7}><CountryChar f={f} size={200} mood="angry" appear={wd('s13', 'haiti')} seed={7} L="fist" R={f > wd('s13', 'freedom') ? 'up' : 'fist'} propR={f > wd('s13', 'risen') ? 'pitchfork' : undefined} look={[1, 0]} /></At>}

          <Label f={f} p={[C.us[0] + 40, C.us[1] + 260]} z={z} t={at('s01', 1.0)} out={at('s01', 3.6)} text="UNITED STATES" size={60} />
          <Label f={f} p={[1800, 2420]} z={z} t={at('s02', 0.2)} out={end('s02') - 4} text="LOUISIANA" sub="828,000 sq mi" size={96} />
          <Label f={f} p={[C.us[0] + 40, C.us[1] + 260]} z={z} t={at('s04', 0.8)} out={end('s04')} text="UNITED STATES" size={58} sub="1783" />
          <Label f={f} p={[2660, 2460]} z={z} t={wd('s04', 'mississippi')} out={end('s04')} text="MISSISSIPPI" size={44} sub="RIVER" color="#ffe08a" />
          <Label f={f} p={[2150, 1330]} z={z} t={tBr + 6} out={end('s05')} text="BRITISH CANADA" size={90} />
          <Label f={f} p={[1760, 2440]} z={z} t={wd('s05', 'louisiana')} out={end('s05')} text="LOUISIANA" sub="SPAIN" size={100} />
          <Label f={f} p={P.neworleans} z={z} t={at('s07', 0.8)} out={end('s07')} text="NEW ORLEANS" size={44} dy={66} />
          <Label f={f} p={P.neworleans} z={z} t={at('s11', 0.6)} out={end('s11')} text="NEW ORLEANS" size={38} dy={62} sub="1802" />
          <Label f={f} p={[1760, 2440]} z={z} t={tFr + 4} out={end('s09')} text="LOUISIANA" sub="FRANCE" size={96} />
          <Label f={f} p={P.paris} z={z} t={fr('s12', 0.8)} out={end('s12')} text="PARIS" size={52} dy={66} />
          <Label f={f} p={P.neworleans} z={z} t={fr('s17', 0.5)} out={end('s17')} text="1 CITY" size={44} dy={66} color="#ffe08a" />
          <Label f={f} p={[1760, 2440]} z={z} t={fr('s17', 0.62)} out={end('s17')} text="HALF A CONTINENT" size={88} />
          {Object.entries(g.future).map(([k, p]: any, i) => <Label key={k} f={f} p={p} z={z} t={wd('s22', 'fifteen') + i * 3} out={end('s22')} text={NAMES[k] || k} size={36} />)}
          <Label f={f} p={g.lc[g.lc.length - 1]} z={z} t={wd('s23', 'pacific')} out={end('s23')} text="PACIFIC OCEAN" size={50} dy={-60} />
          <Label f={f} p={P.stlouis} z={z} t={at('s23', 0.3)} out={end('s23')} text="ST. LOUIS" size={40} dy={56} sub="1804" />

          <Pin f={f} p={P.neworleans} z={z} t={at('s07', 0.5)} out={end('s08')} />
          <Pin f={f} p={P.neworleans} z={z} t={at('s11', 0.3)} out={end('s11')} />
          <Pin f={f} p={P.neworleans} z={z} t={fr('s17', 0.45)} out={end('s17')} col="#ffb000" />
          <Pin f={f} p={P.paris} z={z} t={fr('s12', 0.75)} out={end('s12')} />
          <Pin f={f} p={P.stlouis} z={z} t={at('s23', 0.2)} out={end('s23')} />
        </svg>
      </div>
      {f > at('s07') && f < end('s07') + 6 && (() => { const s = toScr(P.neworleans, cam); return <div style={{position: 'absolute', inset: 0, background: `radial-gradient(circle at ${s[0]}px ${s[1]}px, transparent 160px, rgba(0,0,0,${0.5 * win(f, at('s07'), end('s07'), 10)}) 520px)`}} />; })()}
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,.45) 100%)'}} />
      <MapHud f={f} cam={cam} />
    </div>
  );
};

const MapHud: React.FC<{f: number; cam: any}> = ({f, cam}) => {
  const money = (a: number, b: number, v: number) => Math.round(lin(f, a, b, 0, v, Easing.out(Easing.cubic)));
  const fmt = (n: number) => '$' + n.toLocaleString('en-US');
  const S = (p: number[]) => toScr(p, cam);
  const nola = S(P.neworleans), lp = S([1760, 2300]), hti = S(C.hti), usc = S(C.us), riv = S([2660, 2350]);
  return (
    <>
      <YearRuler f={f} keys={[[at('s04'), 1783], [wd('s09', '1800'), 1800], [wd('s11', '1802'), 1802], [wd('s16', 'april'), 1803], [at('s23'), 1804]]}
        show={[[at('s04', 0.2), end('s05')], [fr('s09', 0.56), end('s09')], [at('s11'), end('s11')], [fr('s17', 0.46), end('s18')]]} />
      <RevealTitle f={f} t={at('s01', 0.05)} out={at('s01', 2.1)} text="THE LOUISIANA PURCHASE" sub="1803" y={170} size={96} />
      {f > at('s01', 2.1) && f < end('s01') && <div style={{position: 'absolute', left: 0, right: 0, top: 90, textAlign: 'center', transform: `scale(${pop(f, at('s01', 2.1)) * (1 + (f - at('s01', 2.1)) * 0.002)})`}}>
        <div style={txt(130, {color: '#7dff8a'})}>{fmt(money(at('s01', 2.1), wd('s01', 'dollars') + 6, 15000000))}</div></div>}
      <CoinRain f={f} a={at('s01', 2.2)} b={wd('s01', 'dollars') + 6} n={22} />
      <Stamp f={f} t={wd('s01', 'doubled')} out={end('s01')} x={1500} y={820} text="×2" col="#ffd34d" size={150} rot={-10} />
      <Fireworks f={f} t={wd('s01', 'doubled') + 2} x={lp[0]} y={lp[1] - 80} />
      <Fireworks f={f} t={wd('s01', 'doubled') + 10} x={usc[0] + 120} y={usc[1] - 160} col="#7fd3ff" />
      <BigArrow f={f} t={wd('s02', 'eight')} out={end('s02') - 4} x={lp[0] - 40} y={lp[1] - 110} ang={130} />
      <Pill f={f} t={wd('s02', 'less')} x={1480} y={880} out={end('s02') - 6} bg="#7dff8a" size={58}>&lt; 3¢ per acre</Pill>
      <Sparkles f={f} a={wd('s02', 'less')} b={end('s02')} x={1480} y={880} r={240} />
      <CurveArrow f={f} t={wd('s04', 'mississippi') + 4} out={end('s04') - 4} a={[riv[0] + 260, riv[1] + 140]} b={[riv[0] + 40, riv[1] - 20]} bend={-0.35} />
      <CurveArrow f={f} t={at('s07', 0.2)} out={end('s07') - 4} a={[nola[0] + 360, nola[1] - 260]} b={[nola[0] + 50, nola[1] - 50]} bend={0.3} col={COL.gold} />
      <BigArrow f={f} t={at('s07', 0.9)} out={end('s07') - 2} x={nola[0] - 30} y={nola[1] - 40} ang={45} />
      <CurveArrow f={f} t={wd('s08', 'hand')} out={wd('s08', 'spain') - 2} a={[nola[0], nola[1] - 30]} b={[usc[0] - 60, usc[1] + 40]} bend={0.35} col="#ff5a5a" w={12} />
      <Stamp f={f} t={fr('s09', 0.6)} out={end('s09')} x={lp[0]} y={lp[1] + 140} text="FRANCE" col="#5b2bb5" size={80} rot={-8} />
      <Stamp f={f} t={wd('s11', 'shut')} out={end('s11')} x={nola[0] + 300} y={nola[1] - 120} text="CLOSED" size={86} rot={-10} />
      <Pill f={f} t={wd('s11', 'war')} x={W - 330} y={H - 170} out={end('s11')} bg="#ff8a7a" size={60}>WAR?</Pill>
      <Pill f={f} t={wd('s12', 'budget')} x={960} y={920} out={end('s12') - 6} bg="#ffe08a" size={56}>Budget: up to $10,000,000</Pill>
      <RevealTitle f={f} t={wd('s13', 'saint')} out={end('s13')} text="SAINT-DOMINGUE" sub="TODAY'S HAITI" y={170} size={88} />
      <PhotoCard f={f} t={wd('s13', 'enslaved') - 4} out={end('s13') - 2} src="ph/card_haiti.jpg" caption="Saint-Domingue, 1802" x={1370} y={600} w={640} h={430} rot={4} />
      <BigArrow f={f} t={wd('s13', 'island')} out={end('s13') - 2} x={hti[0] - 40} y={hti[1] - 60} ang={50} />
      <Smoke f={f} a={fr('s14', 0.33)} b={fr('s14', 0.52)} x={hti[0]} y={hti[1] - 20} n={12} s={1.4} />
      <Stamp f={f} t={wd('s14', 'wiped')} out={fr('s14', 0.52)} x={hti[0]} y={hti[1] - 220} text="DEFEATED" size={70} rot={-8} />
      {f > at('s18') && f < end('s18') && <div style={{position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', transform: `scale(${pop(f, at('s18', 0.3)) * (1 + (f - at('s18')) * 0.0015)})`}}>
        <div style={txt(140, {color: '#7dff8a'})}>{fmt(money(wd('s18', 'agreed'), wd('s18', 'dollars') + 4, 15000000))}</div>
        <div style={{...txt(48, {color: COL.gold}), marginTop: 8}}>FOR ALL OF LOUISIANA</div></div>}
      <CoinRain f={f} a={wd('s18', 'fifteen')} b={end('s18') - 10} />
      <BigArrow f={f} t={fr('s17', 0.5)} out={end('s17') - 2} x={nola[0] - 30} y={nola[1] - 40} ang={45} col={COL.gold} />
      <Stamp f={f} t={wd('s22', 'doubled')} out={end('s22')} x={1560} y={260} text="×2" col="#ffd34d" size={150} rot={-8} />
      {[0, 14, 28, 42, 60].map((d, i) => <Fireworks key={i} f={f} t={wd('s22', 'doubled') + d} x={300 + hash(i) * 1300} y={220 + hash(i + 5) * 380} col={['#ffd34d', '#7fd3ff', '#ff5a5a', '#fff', '#ffd34d'][i]} />)}
      <Stamp f={f} t={at('s22', 0.3)} out={wd('s22', 'doubled') - 2} x={lp[0]} y={lp[1] + 100} text="SOLD!" col="#1f7a34" size={100} rot={-10} />
      <RevealTitle f={f} t={at('s23', 0.2)} out={end('s23') - 4} text="LEWIS & CLARK" sub="1804 – 1806" y={150} size={90} />
      {f > at('s25') && <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: `rgba(0,0,0,${lin(f, at('s25'), at('s25', 0.4), 0, 0.4)})`}}>
        <div style={{transform: `scale(${pop(f, at('s25', 0.1), 9) * (1 + (f - at('s25')) * 0.002)}) rotate(-2deg)`, textAlign: 'center'}}>
          <div style={txt(120)}>BEST DEAL</div><div style={txt(120, {color: COL.gold})}>IN HISTORY?</div>
          <div style={{...txt(48), marginTop: 20}}>▼ Comment below ▼</div></div></div>}
    </>
  );
};
