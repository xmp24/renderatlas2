import React, {useMemo} from 'react';
import {Img, staticFile, Easing} from 'remotion';
import G from './geo.json';
import {at, fr, end, wd, lin, pop, win, Face, txt, Pill, DateCard, COL, W, H, hash, clamp, SC, Mood} from './lib';

const g: any = G;
const NAMES: Record<string,string> = {AR:'ARKANSAS',MO:'MISSOURI',IA:'IOWA',OK:'OKLAHOMA',KS:'KANSAS',NE:'NEBRASKA',MN:'MINNESOTA',ND:'N. DAKOTA',SD:'S. DAKOTA',MT:'MONTANA',WY:'WYOMING',CO:'COLORADO',NM:'N. MEXICO',TX:'TEXAS',LA:'LOUISIANA'};
const P = g.pts, C = g.cen;
const mid = (a: number[], b: number[], k = 0.5) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

// ---------- cámara ----------
type K = [number, number, number, number]; // frame, x, y, zoom
const NA: [number, number, number] = [2330, 2180, 0.5];
const keys = (): K[] => {
  const k: K[] = [];
  const add = (t: number, x: number, y: number, z: number) => k.push([t, x, y, z]);
  add(0, 4300, 2300, 0.215);                       // mundo
  add(at('s01', 1.6), 2500, 2150, 0.56);           // vuelo a EE. UU.
  add(fr('s01', 0.99), 2380, 2160, 0.6);
  add(at('s02', 0.4), 1760, 2180, 0.66);           // Luisiana
  add(end('s02'), 1820, 2200, 0.72);
  add(at('s04', 0.3), 2950, 2120, 0.74);           // 1783
  add(end('s04') - 6, 2700, 2140, 0.66);
  add(at('s05', 0.5), 2250, 1960, 0.43);           // Canadá + España
  add(end('s05'), 2200, 2050, 0.45);
  add(fr('s06', 0.5), 2700, 2350, 0.86);           // ríos
  add(end('s06'), 2580, 2560, 0.98);
  add(at('s07', 1.2), P.neworleans[0] + 40, P.neworleans[1] - 120, 1.45);
  add(end('s07'), P.neworleans[0], P.neworleans[1] - 100, 1.55);
  add(at('s08', 1.0), 2250, 2400, 0.62);
  add(end('s08'), 2230, 2380, 0.6);
  add(fr('s09', 0.5), 1900, 2250, 0.56);
  add(end('s09'), 1880, 2230, 0.6);
  add(at('s11', 0.6), 2520, 2600, 0.95);
  add(end('s11'), 2480, 2580, 1.0);
  add(fr('s12', 0.55), 4700, 2050, 0.27);          // Atlántico
  add(end('s12'), 5600, 1900, 0.3);
  add(at('s13', 1.6), C.hti[0] - 120, C.hti[1] - 60, 1.15);
  add(end('s13'), C.hti[0] - 60, C.hti[1] - 40, 1.3);
  add(at('s14', 0.8), 5500, 2700, 0.27);
  add(fr('s14', 0.5), 4900, 2900, 0.3);
  add(fr('s17', 0.45), 1900, 2300, 0.42);
  add(end('s17'), 1850, 2280, 0.62);
  add(at('s18', 0.5), 1800, 2230, 0.66);
  add(end('s18'), 1760, 2210, 0.7);
  add(at('s22', 0.7), 2360, 2160, 0.53);
  add(end('s22'), 2320, 2160, 0.56);
  add(at('s23', 0.8), 2100, 1950, 0.7);
  add(fr('s23', 0.7), 1500, 1800, 0.66);
  add(end('s23'), 1400, 1820, 0.62);
  add(at('s24', 1.5), 2400, 2150, 0.47);
  add(end('s25') + 30, 2400, 2150, 0.5);
  return k.sort((a, b) => a[0] - b[0]);
};
let KEYS: K[] | null = null;
export const camAt = (f: number) => {
  KEYS = KEYS || keys();
  const k = KEYS;
  if (f <= k[0][0]) return {x: k[0][1], y: k[0][2], z: k[0][3]};
  for (let i = 0; i < k.length - 1; i++) {
    const a = k[i], b = k[i + 1];
    if (f <= b[0]) {
      const e = Easing.bezier(0.5, 0, 0.25, 1)((f - a[0]) / Math.max(1, b[0] - a[0]));
      return {x: a[1] + (b[1] - a[1]) * e, y: a[2] + (b[2] - a[2]) * e, z: Math.exp(Math.log(a[3]) + (Math.log(b[3]) - Math.log(a[3])) * e)};
    }
  }
  const l = k[k.length - 1];
  return {x: l[1], y: l[2], z: l[3]};
};

// recorrer un path SVG (para barriles, barcos, rutas)
const usePath = (d: string) => useMemo(() => {
  const el = document.createElementNS('http://www.w3.org/2000/svg', 'path'); el.setAttribute('d', d);
  const L = el.getTotalLength(); return {el, L, pt: (k: number) => { const p = el.getPointAtLength(clamp(k) * L); return [p.x, p.y]; }};
}, [d]);

// ---------- piezas ----------
const Terr: React.FC<{d: string; col: string; light: string; o: number; flood?: number; fc?: number[]; z: number; hatch?: boolean; glow?: number}> = ({d, col, light, o, flood = 1, fc = [0, 0], z, hatch, glow = 0}) => {
  if (o <= 0.001) return null;
  const id = useMemo(() => 'c' + Math.floor(hash(d.length) * 1e9), [d]);
  return (
    <g opacity={o}>
      {flood < 1 && <defs><clipPath id={id}><circle cx={fc[0]} cy={fc[1]} r={flood * 2600} /></clipPath></defs>}
      <g clipPath={flood < 1 ? `url(#${id})` : undefined}>
        <path d={d} fill={col} fillOpacity={0.62 + glow * 0.25} stroke={light} strokeWidth={3.2 / z} strokeLinejoin="round" />
        {hatch && <path d={d} fill="url(#hatch)" />}
        {glow > 0 && <path d={d} fill="none" stroke="#fff" strokeOpacity={glow} strokeWidth={9 / z} strokeLinejoin="round" style={{filter: 'blur(3px)'}} />}
      </g>
    </g>
  );
};
const At: React.FC<{p: number[]; z: number; children: any; s?: number}> = ({p, z, children, s = 1}) => <g transform={`translate(${p[0]},${p[1]}) scale(${s / z})`}>{children}</g>;

const Label: React.FC<{f: number; p: number[]; z: number; t: number; out?: number; text: string; size?: number; sub?: string; dy?: number; color?: string}> = ({f, p, z, t, out = 1e9, text, size = 34, sub, dy = 0, color = '#fff'}) => {
  const k = pop(f, t, 12) * (f > out ? lin(f, out, out + 8, 1, 0) : 1);
  if (k <= 0.001) return null;
  const st = {fontFamily: 'PF, Georgia, serif', fontWeight: 900, paintOrder: 'stroke', stroke: '#111', strokeLinejoin: 'round'} as any;
  return (
    <At p={p} z={z}>
      <g transform={`translate(0,${dy}) scale(${k})`} opacity={clamp(k * 1.5)}>
        <text textAnchor="middle" fontSize={size} fill={color} strokeWidth={size * 0.16} style={st}>{text}</text>
        {sub && <text textAnchor="middle" y={size * 0.85} fontSize={size * 0.55} fill={COL.gold} strokeWidth={size * 0.1} style={st}>{sub}</text>}
      </g>
    </At>
  );
};
const Pin: React.FC<{f: number; p: number[]; z: number; t: number; out?: number; col?: string}> = ({f, p, z, t, out = 1e9, col = '#e02424'}) => {
  const k = pop(f, t, 8) * (f > out ? lin(f, out, out + 8, 1, 0) : 1);
  if (k <= 0.001) return null;
  const ring = ((f - t) % 40) / 40;
  return (
    <At p={p} z={z}>
      <circle r={14 + ring * 40} fill="none" stroke={col} strokeWidth={4} opacity={(1 - ring) * k} />
      <g transform={`scale(${k}) translate(0,${-(1 - k) * 40})`}>
        <circle r={17} fill="#fff" stroke={col} strokeWidth={8} /><circle r={6} fill={col} />
      </g>
    </At>
  );
};
const Barrel: React.FC<{s?: number}> = ({s = 1}) => (
  <g transform={`scale(${s})`}>
    <rect x={-13} y={-16} width={26} height={32} rx={9} fill="#9a6232" stroke="#2a1608" strokeWidth={3.5} />
    <path d="M-12,-7 H12 M-12,7 H12" stroke="#2a1608" strokeWidth={3} />
  </g>
);
const Ship: React.FC<{flag: 'us' | 'fr'; s?: number; f: number; dir?: number}> = ({flag, s = 1, f, dir = 1}) => (
  <g transform={`scale(${s * dir},${s}) rotate(${Math.sin(f / 7) * 4})`}>
    <path d="M-46,8 L46,8 L34,28 L-36,28 Z" fill="#6b3d1f" stroke="#1a0d05" strokeWidth={4} strokeLinejoin="round" />
    <path d="M-4,6 V-58" stroke="#1a0d05" strokeWidth={4} />
    <path d="M-2,-54 Q26,-30 -2,-6 Z" fill="#f4efe3" stroke="#1a0d05" strokeWidth={3.5} />
    <path d="M-8,-48 Q-34,-28 -8,-8 Z" fill="#ebe4d2" stroke="#1a0d05" strokeWidth={3.5} />
    {flag === 'us' ? <g transform="translate(-4,-70)"><rect width={26} height={16} fill="#c8102e" stroke="#111" strokeWidth={2} /><rect y={5} width={26} height={3} fill="#fff" /><rect y={11} width={26} height={2} fill="#fff" /><rect width={11} height={9} fill="#1a3a8a" /></g>
      : <g transform="translate(-4,-70)"><rect width={9} height={16} fill="#1a3a8a" /><rect x={9} width={9} height={16} fill="#fff" /><rect x={18} width={9} height={16} fill="#d22" /><rect width={27} height={16} fill="none" stroke="#111" strokeWidth={2} /></g>}
  </g>
);

// ---------- capa del mapa ----------
export const MapLayer: React.FC<{f: number}> = ({f}) => {
  const cam = camAt(f);
  const z = cam.z;
  const tx = W / 2 - cam.x * z, ty = H / 2 - cam.y * z;

  // estado de territorios en el tiempo
  const tHook = 0, tRewind = at('s04'), tSpain = at('s05', 0.3), tBr = wd('s05', 'british'), tFr = fr('s09', 0.55), tBuy = at('s22', 0.2);
  const hook = f < tRewind;
  const usO = 1;
  // gancho: Luisiana se inunda de azul (el país se duplica)
  const lpHookFlood = lin(f, at('s01', 2.3), at('s01', 4.6));
  const lpCol = f < tFr ? [COL.sp, COL.spL] : f < tBuy ? [COL.fr, COL.frL] : [COL.us, COL.usL];
  const lpFloodFr = lin(f, tFr, tFr + 30), lpFloodUs = lin(f, tBuy, tBuy + 40);
  const spO = hook ? 0 : lin(f, tSpain, tSpain + 12);
  const brO = hook ? 0 : lin(f, tBr, tBr + 12);
  const lpGlow = (f > at('s02') && f < end('s02')) || (f > at('s18') && f < end('s18')) ? 0.5 + 0.5 * Math.sin(f / 5) : 0;

  // ríos (s06–s07)
  const rivO = win(f, fr('s06', 0.45), end('s07') + 10, 10);
  const miss = usePath(g.riv.Mississippi.split('M').filter(Boolean).map((s: string) => 'M' + s).sort((a: string, b: string) => b.length - a.length)[0]);
  const ohio = usePath(g.riv.Ohio.split('M').filter(Boolean).map((s: string) => 'M' + s).sort((a: string, b: string) => b.length - a.length)[0]);
  const tenn = usePath(g.riv.Tennessee.split('M').filter(Boolean).map((s: string) => 'M' + s).sort((a: string, b: string) => b.length - a.length)[0]);
  const lc = usePath('M' + g.lc.map((p: number[]) => p.join(',')).join('L'));
  const atl = usePath(`M${P.cape[0]},${P.cape[1]} C${P.cape[0] + 1400},${P.cape[1] - 900} ${P.paris[0] - 2200},${P.paris[1] - 500} ${P.paris[0] - 380},${P.paris[1] + 40}`);
  const fleet = usePath(`M${P.paris[0] - 500},${P.paris[1] + 500} C${P.paris[0] - 2500},${P.paris[1] + 1900} ${C.hti[0] + 1600},${C.hti[1] - 200} ${C.hti[0] + 200},${C.hti[1] - 60}`);

  const nolaClosed = f > wd('s11', 'shut') && f < end('s11');
  const usMood: Mood = f < at('s04') ? 'happy' : f < at('s08') ? 'normal' : f < tFr ? 'normal' : f < at('s11') ? 'shock' : f < end('s11') ? 'angry' : f < at('s22') ? 'worried' : 'happy';

  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: '#0c2c45'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: g.W, height: g.H, transformOrigin: '0 0', transform: `translate(${tx}px,${ty}px) scale(${z})`}}>
        <Img src={staticFile('sat.jpg')} style={{position: 'absolute', width: g.W, height: g.H}} />
        {/* gradación de color tipo documental */}
        <div style={{position: 'absolute', inset: 0, background: 'rgba(20,70,110,0.10)', mixBlendMode: 'multiply'}} />
        <svg width={g.W} height={g.H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
          <defs>
            <pattern id="hatch" width={40} height={40} patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width={14} height={40} fill="#fff" opacity={0.18} /></pattern>
          </defs>
          {/* Europa (para las escenas del Atlántico) */}
          <Terr d={g.fr} col={COL.fr} light={COL.frL} o={win(f, at('s09'), end('s16'), 12)} z={z} />
          <Terr d={g.gb} col={COL.br} light={COL.brL} o={win(f, at('s12'), end('s16'), 12)} z={z} />
          <Terr d={g.es} col={COL.sp} light={COL.spL} o={win(f, at('s12'), end('s16'), 12)} z={z} />
          <Terr d={g.hti} col={COL.hti} light="#8ff0b8" o={win(f, at('s13'), end('s15'), 10)} z={z} glow={f > at('s13') && f < end('s13') ? 0.4 + 0.4 * Math.sin(f / 4) : 0} />
          <Terr d={g.br} col={COL.br} light={COL.brL} o={brO} z={z} flood={lin(f, tBr, tBr + 26)} fc={[2600, 1500]} />
          <Terr d={g.sp} col={COL.sp} light={COL.spL} o={spO} z={z} flood={lin(f, tSpain, tSpain + 30)} fc={[1500, 2800]} />
          <Terr d={g.org} col={COL.org} light="#d7dee2" o={spO * 0.8} z={z} hatch />
          {/* Luisiana */}
          {hook ? <Terr d={g.lp} col="#5fa8ff" light="#ffffff" o={1} z={z} flood={lpHookFlood} fc={P.stlouis} glow={f > at('s01', 2.3) ? 0.55 + 0.35 * Math.sin(f / 5) : 0} />
            : <>
              <Terr d={g.lp} col={COL.sp} light={COL.spL} o={spO} z={z} flood={lin(f, tSpain, tSpain + 30)} fc={[1500, 2800]} />
              <Terr d={g.lp} col={COL.fr} light={COL.frL} o={f >= tFr ? 1 : 0} z={z} flood={lpFloodFr} fc={P.neworleans} glow={f < tBuy ? lpGlow : 0} />
              <Terr d={g.lp} col={COL.us} light={COL.usL} o={f >= tBuy ? 1 : 0} z={z} flood={lpFloodUs} fc={P.stlouis} />
            </>}
          <Terr d={g.us} col={COL.us} light={COL.usL} o={usO} z={z} flood={f < tRewind ? lin(f, 2, 24) : lin(f, tRewind + 4, tRewind + 30)} fc={P.washington} />
          {/* frontera del Misisipi */}
          {f > tRewind && f < end('s04') && <path d={miss.el.getAttribute('d')!} fill="none" stroke="#ffd34d" strokeWidth={9 / z} strokeDasharray={`${miss.L}`} strokeDashoffset={miss.L * (1 - lin(f, wd('s04', 'mississippi'), wd('s04', 'mississippi') + 30))} style={{filter: 'drop-shadow(0 0 6px #ffcf40)'}} />}

          {/* ríos con barriles */}
          {rivO > 0 && <g opacity={rivO}>
            {[miss, ohio, tenn].map((r, i) => <path key={i} d={r.el.getAttribute('d')!} fill="none" stroke="#7fd8ff" strokeWidth={(i ? 6 : 9) / z} strokeLinecap="round" style={{filter: 'drop-shadow(0 0 5px #5cc8ff)'}} />)}
            {Array.from({length: 18}).map((_, i) => {
              const r = i % 3 === 0 ? ohio : i % 3 === 1 ? tenn : miss;
              const sp = 0.0045 + hash(i) * 0.002;
              let k = ((f - fr('s06', 0.45)) * sp + hash(i + 9)) % 1;
              if (r === miss) k = 0.35 + k * 0.65; // tramo bajo del Misisipi
              const pt = r.pt(r === miss ? k : k);
              const toNola = f > at('s07') ? lin(f, at('s07') + i * 2, at('s07') + 26 + i * 2) : 0;
              const p2 = [pt[0] + (P.neworleans[0] - pt[0]) * toNola, pt[1] + (P.neworleans[1] - pt[1]) * toNola];
              return <At key={i} p={p2} z={z}><g opacity={1 - toNola * 0.9}><Barrel s={0.9} /></g></At>;
            })}
          </g>}
          {/* almacenes cerrados: barriles amontonados */}
          {f > at('s11') && f < end('s11') && Array.from({length: 14}).map((_, i) => {
            const t0 = at('s11') + 8 + i * 5;
            const k = pop(f, t0, 10);
            const p = [P.neworleans[0] - 120 + (i % 5) * 26, P.neworleans[1] - 150 - Math.floor(i / 5) * 30 - (1 - k) * 80];
            return <At key={i} p={p} z={z}><g opacity={clamp(k * 2)}><Barrel s={0.8} /></g></At>;
          })}

          {/* barco de Monroe */}
          {f > fr('s12', 0.5) && f < end('s12') + 4 && (() => { const k = lin(f, fr('s12', 0.52), end('s12') - 4); const p = atl.pt(k);
            return <><path d={atl.el.getAttribute('d')!} fill="none" stroke="#fff" strokeWidth={5 / z} strokeDasharray={`${18 / z} ${14 / z}`} strokeDashoffset={-f * 2 / z} opacity={0.75} strokeLinecap="round" clipPath={undefined} />
              <At p={p} z={z} s={2.2}><Ship flag="us" f={f} /></At></>; })()}
          {/* flota francesa a Haití */}
          {f > at('s14') && f < fr('s14', 0.52) && [0, 1, 2, 3].map((i) => { const k = lin(f, at('s14') + i * 6, fr('s14', 0.5)); const p = fleet.pt(k);
            return <At key={i} p={[p[0] + (i % 2) * 120 - 60, p[1] + i * 55 - 80]} z={z} s={1.9}><Ship flag="fr" f={f + i * 9} dir={-1} /></At>; })}

          {/* Lewis y Clark */}
          {f > at('s23') && f < end('s24') && (() => { const k = lin(f, at('s23', 0.4), end('s23') - 10, 0, 1, Easing.inOut(Easing.quad)); const p = lc.pt(k);
            return <><path d={lc.el.getAttribute('d')!} fill="none" stroke="#fff" strokeWidth={7 / z} strokeDasharray={`${lc.L * k} ${lc.L}`} strokeLinecap="round" strokeLinejoin="round" style={{filter: 'drop-shadow(0 2px 2px #000)'}} />
              <path d={lc.el.getAttribute('d')!} fill="none" stroke="#e0402c" strokeWidth={3.5 / z} strokeDasharray={`${14 / z} ${10 / z}`} opacity={0.95} style={{clipPath: undefined}} />
              <At p={p} z={z} s={2.2}><g transform={`translate(0,${-12 - Math.abs(Math.sin(f / 3)) * 8})`}><circle r={16} fill="#f8f6f2" stroke="#2e211d" strokeWidth={5} /><circle cx={-5} cy={-2} r={2.6} fill="#2b1f1c" /><circle cx={5} cy={-2} r={2.6} fill="#2b1f1c" /><path d="M-16,-10 Q0,-34 16,-10 Z" fill="#6b4a2a" stroke="#2e211d" strokeWidth={4} /></g></At></>; })()}

          {/* caras */}
          <At p={hook ? [C.us[0] + 40, C.us[1] - 40] : [C.us[0] + 40, C.us[1] - 40]} z={z} s={1}>
            <Face f={f} size={f > tBuy ? 260 : 210} mood={usMood} appear={at('s01', 0.6)} seed={1} look={f > at('s05') && f < end('s11') ? [-1, 0] : [0, 0]} sweat={f > at('s20') && f < at('s22')} />
          </At>
          {!hook && f < tFr && <At p={[1640, 2020]} z={z}><Face f={f} size={200} mood={f > at('s08') && f < end('s08') ? 'happy' : 'normal'} appear={tSpain + 10} seed={2} look={[1, 0]} /></At>}
          {!hook && <At p={[1380, 2950]} z={z}><Face f={f} size={200} mood="smug" appear={tSpain + 16} seed={5} look={[1, -0.5]} /></At>}
          {!hook && <At p={[2950, 1180]} z={z}><Face f={f} size={200} mood={f > at('s15') && f < end('s15') ? 'angry' : 'smug'} appear={tBr + 8} seed={3} look={[0, 1]} /></At>}
          {f >= tFr && f < tBuy && <At p={[1640, 2020]} z={z}><Face f={f} size={215} mood={f > at('s18') ? 'happy' : 'smug'} appear={tFr + 8} seed={4} look={[1, 0]} /></At>}
          {f > at('s09') && f < end('s16') && <At p={C.fr} z={z}><Face f={f} size={200} mood={f > at('s14') ? 'angry' : 'smug'} appear={at('s12')} seed={6} look={[-1, 0]} /></At>}
          {f > at('s13') && f < end('s15') && <At p={C.hti} z={z} s={0.75}><Face f={f} size={200} mood="angry" appear={wd('s13', 'haiti')} seed={7} look={[1, 0]} /></At>}

          {/* etiquetas */}
          <Label f={f} p={[C.us[0] + 40, C.us[1] + 250]} z={z} t={at('s01', 1.0)} out={at('s01', 4)} text="UNITED STATES" size={60} />
          <Label f={f} p={[1800, 2350]} z={z} t={at('s02', 0.2)} out={end('s02') - 4} text="LOUISIANA" sub="828,000 sq mi" size={87} />
          <Label f={f} p={[C.us[0] + 40, C.us[1] + 250]} z={z} t={at('s04', 0.8)} out={end('s04')} text="UNITED STATES" size={57} sub="1783" />
          <Label f={f} p={[2380, 1480]} z={z} t={tBr + 6} out={end('s05')} text="BRITISH CANADA" size={90} />
          <Label f={f} p={[1760, 2420]} z={z} t={wd('s05', 'louisiana')} out={end('s05')} text="LOUISIANA" sub="SPAIN" size={99} />
          <Label f={f} p={P.neworleans} z={z} t={at('s07', 0.8)} out={end('s07')} text="NEW ORLEANS" size={45} dy={58} />
          <Label f={f} p={P.neworleans} z={z} t={at('s11', 0.6)} out={end('s11')} text="NEW ORLEANS" size={39} dy={52} sub="1802" />
          <Label f={f} p={[1760, 2420]} z={z} t={tFr + 4} out={end('s09')} text="LOUISIANA" sub="FRANCE" size={96} />
          <Label f={f} p={P.paris} z={z} t={fr('s12', 0.8)} out={end('s12')} text="PARIS" size={51} dy={56} />
          <Label f={f} p={C.hti} z={z} t={wd('s13', 'saint')} out={end('s13')} text="SAINT-DOMINGUE" sub="(HAITI)" size={42} dy={78} />
          <Label f={f} p={P.neworleans} z={z} t={fr('s17', 0.5)} out={end('s17')} text="1 city" size={42} dy={56} color="#ffe08a" />
          <Label f={f} p={[1760, 2420]} z={z} t={fr('s17', 0.62)} out={end('s17')} text="HALF A CONTINENT" size={90} />
          {Object.entries(g.future).map(([k, p]: any, i) => <Label key={k} f={f} p={p} z={z} t={wd('s22', 'fifteen') + i * 3} out={end('s22')} text={NAMES[k] || k} size={38} />)}
          <Label f={f} p={g.lc[g.lc.length - 1]} z={z} t={wd('s23', 'pacific')} out={end('s23')} text="PACIFIC OCEAN" size={51} dy={-50} />
          <Label f={f} p={P.stlouis} z={z} t={at('s23', 0.3)} out={end('s23')} text="ST. LOUIS" size={39} dy={46} sub="1804" />

          <Pin f={f} p={P.neworleans} z={z} t={at('s07', 0.5)} out={end('s08')} />
          <Pin f={f} p={P.neworleans} z={z} t={at('s11', 0.3)} out={end('s11')} />
          <Pin f={f} p={P.neworleans} z={z} t={fr('s17', 0.45)} out={end('s17')} col="#ffb000" />
          {nolaClosed && <At p={[P.neworleans[0], P.neworleans[1] - 10]} z={z}><g transform={`scale(${pop(f, wd('s11', 'shut'), 8)}) rotate(-8)`}>
            <rect x={-92} y={-120} width={184} height={56} rx={8} fill="#c62828" stroke="#111" strokeWidth={5} />
            <text y={-80} textAnchor="middle" fontSize={38} fontFamily="PF, Georgia, serif" fontWeight={900} fill="#fff">CLOSED</text></g></At>}
        </svg>
      </div>
      {/* viñeta */}
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,.45) 100%)'}} />
      <MapHud f={f} />
    </div>
  );
};

// HUD en pantalla (sobre el mapa)
const MapHud: React.FC<{f: number}> = ({f}) => {
  const money = (a: number, b: number, v: number) => Math.round(lin(f, a, b, 0, v, Easing.out(Easing.cubic)));
  const fmt = (n: number) => '$' + n.toLocaleString('en-US');
  return (
    <>
      {/* gancho */}
      <DateCard f={f} t={at('s01', 0.1)} out={at('s01', 2.4)} big="1803" />
      {f > at('s01', 2.1) && f < end('s01') && <div style={{position: 'absolute', left: 0, right: 0, top: 80, textAlign: 'center', transform: `scale(${pop(f, at('s01', 2.1))})`}}>
        <div style={txt(120, {color: '#7dff8a'})}>{fmt(money(at('s01', 2.1), wd('s01', 'dollars') + 6, 15000000))}</div></div>}
      {f > wd('s01', 'doubled') && f < end('s01') + 2 && <div style={{position: 'absolute', right: 150, bottom: 150, transform: `scale(${pop(f, wd('s01', 'doubled'), 7)}) rotate(-8deg)`}}><div style={txt(180, {color: COL.gold})}>×2</div></div>}
      <Pill f={f} t={wd('s02', 'less')} x={1500} y={880} out={end('s02') - 6} bg="#7dff8a">&lt; 3¢ per acre</Pill>
      <DateCard f={f} t={at('s04', 0.15)} out={fr('s04', 0.55)} big="1783" small="INDEPENDENCE" />
      <DateCard f={f} t={wd('s11', '1802')} out={fr('s11', 0.5)} big="1802" />
      <Pill f={f} t={wd('s12', 'budget')} x={960} y={900} out={end('s12') - 6} bg="#ffe08a">Budget: up to $10,000,000</Pill>
      {f > at('s18') && f < end('s18') && <div style={{position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'center', transform: `scale(${pop(f, at('s18', 0.3))})`}}>
        <div style={txt(130, {color: '#7dff8a'})}>{fmt(money(wd('s18', 'agreed'), wd('s18', 'dollars') + 4, 15000000))}</div>
        <div style={{...txt(44, {color: COL.gold}), marginTop: 8}}>FOR ALL OF LOUISIANA</div></div>}
      {f > at('s22', 0.6) && f < end('s22') && <div style={{position: 'absolute', right: 120, top: 90, transform: `scale(${pop(f, wd('s22', 'doubled'), 7)}) rotate(-6deg)`}}><div style={txt(160, {color: COL.gold})}>×2</div></div>}
      <DateCard f={f} t={at('s23', 0.2)} out={end('s23') - 4} big="1804–1806" small="LEWIS & CLARK" />
      {/* cierre: pregunta de 3 s */}
      {f > at('s25') && <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: `rgba(0,0,0,${lin(f, at('s25'), at('s25', 0.4), 0, 0.35)})`}}>
        <div style={{transform: `scale(${pop(f, at('s25', 0.1), 9)}) rotate(-2deg)`, textAlign: 'center'}}>
          <div style={txt(110)}>BEST DEAL</div><div style={txt(110, {color: COL.gold})}>IN HISTORY?</div>
          <div style={{...txt(46, {color: '#fff'}), marginTop: 18}}>▼ Comment below ▼</div></div></div>}
    </>
  );
};
