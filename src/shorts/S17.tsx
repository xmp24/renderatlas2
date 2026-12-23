// Hace 20.000 años el mar estaba ~120 m más bajo: la plataforma de la Sonda era tierra (borde aproximado)
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {AbsoluteFill} from 'remotion';
import {back, C, camara, camino, cl, enMapa, Etq, FPS, hexEn, letra, Marco, mez, O, orden, ORO, Panel, Pide, Placa, pos, proy, pulso, rnd, ROJO, suave, suave5, Suelo, Svg, tiempos, Titulo, vis, Barco} from './kit';
import {Gajah} from './util6';
import S from './s17.json'; import D from './s17_dur.json'; import P from './s17_pal.json'; import GEO from './s3_geo.json'; import SG from './s17_geo.json';
const T = tiempos('s17', S, D, P), {L, W} = T, a = (i: string) => L(i).t0, z = (i: string) => L(i).t1;
const M = {id: 'id', C: GEO.C, rect: GEO.rect, E: GEO.E}, G = pos(M), DD = camino((GEO as any).es), g = (lo: number, la: number) => {const p = G(lo, la); return [p.X, p.Y];};
const SBY = g(112.75, -7.1), BJM = g(114.5, -3.5), KL = g(102.4, 4), SUN = g(108, 0), B0 = a('l4') - 0.35, B1 = z('l5'), F0 = W('l11', 2) + 0.1, F1 = a('l12') + 1.5, I0 = a('l8') - 0.2, I1 = z('l9') - 0.15, V0 = a('l12') - 0.1, V1 = z('l12') + 0.35;
const nivel = (t: number) => suave((t - B0) / (B1 - B0)) * (1 - suave((t - F0) / (F1 - F0)));
const HX = SG.h.map((h, i) => ({d: hexEn(h[0], h[1], SG.s * 1.03), r: 0.06 + h[2] * 0.86 + rnd(i) * 0.05, c: ['#c9a765', '#bf9c5b', '#a9a356', '#d3b475'][Math.floor(rnd(i + 4) * 4)], k: i, x: h[0], y: h[1]}));
const cam = camara((t) => C(SBY[0] + 8, SBY[1] - 45, 2.6 + t * 0.03, 42, -3), [{a: a('l3') - 0.1, d: 1.0, f: (d) => C(SBY[0] - 40, SBY[1] - 90, 1.7 + d * 0.02, 38, 2)}, {a: a('l4') + 0.1, d: 1.2, f: (d) => C(SUN[0] + 25 + d * 5, SUN[1] - 10, 1.72, 34, -2)}, {a: a('l6') - 0.15, d: 0.9, f: (d) => C(SUN[0] + 10, SUN[1], 1.95 + d * 0.03, 36, 2)}, {a: a('l8') - 0.4, d: 0.9, f: (d) => {const u = cl((a('l8') - 0.4 + d - I0) / (I1 - I0)); return C(mez(SBY[0], BJM[0], u) - 4, mez(SBY[1], BJM[1], u) - 22, 3.3, 44, -3);}}, {a: a('l10') - 0.25, d: 0.9, f: (d) => C(KL[0] + 25 + d * 5, KL[1] + 10, 2.1, 38, 3)}, {a: a('l11') - 0.1, d: 0.9, f: (d) => C(SUN[0] + 30, SUN[1] + 5, 1.72 + d * 0.02, 36, -1)}, {a: a('l12') - 0.25, d: 0.7, f: (d) => C(SBY[0] + 5, SBY[1] - 45, 2.9, 42, 2)}, {a: a('l13') - 0.45, d: 0.9, f: (d) => C(SUN[0] + 20, SUN[1] - 20, 1.75 + d * 0.03, 38, -2)}], T.FIN);
const Comp: React.FC = () => {
  const t = useCurrentFrame() / FPS, c = cam(t), pr = proy(c), n = nivel(t), pas = vis(t, a('l3'), T.FIN - 0.75, 0.6, 0.4) * (1 - suave((t - F1) / 0.5)), u = t < V0 ? cl((t - I0) / (I1 - I0)) : 1 - suave((t - V0) / (V1 - V0)), X = mez(SBY[0], BJM[0], u) + Math.sin(u * 6) * 4, Y = mez(SBY[1], BJM[1], u), anda = (t > I0 && t < I1) || (t > V0 && t < V1), corre = t > V0 && t < V1;
  const m = Math.round(120 * n), gE = vis(t, a('l8') - 0.35, a('l10') - 0.1, 0.35, 0.3), eP = [X + 21, Y - 6 + Math.sin(t) * 1];
  const its = [enMapa(T, t, pr, c.z, 'id', t < I0 ? SBY[0] : X, t < I0 ? SBY[1] : Y, c.z > 2.5 ? 23 : 30, corre ? 'grito' : 'feliz', {k: 'id', salto: anda ? (corre ? 1.3 : 0.65) : 0, rot: anda ? Math.sin(t * (corre ? 20 : 11)) * 9 : undefined, manos: corre ? 1.2 : undefined}), enMapa(T, t, pr, c.z, 'my', KL[0], KL[1], 32, t > a('l4') - 0.1 && t < a('l7') ? 'miedo' : t > a('l11') - 0.1 ? 'miedo' : 'feliz'),
    t > a('l13') - 0.6 && enMapa(T, t, pr, c.z, 'th', g(101, 15)[0], g(101, 15)[1], 52 * back((t - a('l13') + 0.6) / 0.4) * (1 - suave((t - T.FIN + 0.6) / 0.25)), 'feliz'), gE > 0.02 && (() => {const q = pr(eP[0], eP[1], 0); return {o: q.y - 1, n: <Svg key="gj"><Gajah x={q.x + 70} y={q.y - 40} e={1.05 * gE} t={t} flip={u > 0.05} /></Svg>};})()];
  const hielo = vis(t, a('l11') - 0.1, a('l12') + 0.1, 0.25, 0.3);
  return <Marco T={T} t={t} golpes={[[B0 + 0.2, 8], [F0 + 0.1, 13]]} encima={<>
    <AbsoluteFill style={{background: '#bfe6ff', opacity: 0.1 * n}} />
    <Titulo T={T} t={t} hasta={a('l3') - 0.1} tam={86}>JAWA KE KALIMANTAN<br /><ORO tam={128}>JALAN KAKI?!</ORO></Titulo>
    {t > W('l3', 2) - 0.05 && t < a('l4') + 0.25 && <div style={{position: 'absolute', left: 0, right: 0, top: 200, ...letra(118), transform: `scale(${back((t - W('l3', 2) + 0.05) / 0.3) * (1 - suave((t - a('l4')) / 0.22))})`}}>20.000<br />TAHUN LALU</div>}
    <Panel v={vis(t, a('l4') + 0.1, a('l13') - 0.35, 0.3, 0.25)} h={150}><div style={{position: 'absolute', left: 30, top: 14, fontSize: 38, color: '#7a5a2a'}}>PERMUKAAN LAUT</div><div style={{position: 'absolute', left: 28, top: 52, fontSize: 84, lineHeight: 1, color: '#1d6fb8', fontVariantNumeric: 'tabular-nums'}}>{m ? '−' : ''}{m} m</div><div style={{position: 'absolute', right: 28, top: 26, width: 440, height: 90, borderRadius: 16, border: `6px solid ${O}`, background: '#cfae6d', overflow: 'hidden'}}><div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: `${100 - 74 * n}%`, background: '#3f9fe0', borderTop: '6px solid #dff4ff'}} /></div></Panel>
    {t > W('l7', 1) - 0.05 && t < a('l8') - 0.15 && <div style={{position: 'absolute', left: 0, right: 0, top: 330, ...letra(158), transform: `rotate(-3deg) scale(${back((t - W('l7', 1) + 0.05) / 0.3) * (1 - suave((t - a('l8') + 0.35) / 0.2))})`}}>SUNDALAND</div>}
    <Etq x={540} y={370} v={vis(t, a('l9') + 0.8, a('l10') - 0.1, 0.25, 0.2)} tam={70} rot={-2}><span style={{fontSize: 38, color: '#7a5a2a'}}>SURABAYA → BANJARMASIN ± 480 km</span><br />HARI KE-{Math.max(1, Math.min(12, Math.ceil(12 * u)))}</Etq>
    {hielo > 0.02 && <Svg op={hielo}>{Array.from({length: 9}, (_, k) => {const f = (t * 0.7 + rnd(k)) % 1; return <path key={k} d="M-26,-20L18,-28L32,6L8,30L-28,18Z" transform={`translate(${80 + rnd(k + 3) * 920} ${330 + f * 900}) rotate(${f * 200}) scale(${(1 - f * 0.8) * 1.5})`} fill="#e8f8ff" stroke="#7fc4ee" strokeWidth={5} />;})}</Svg>}
    <Pide T={T} t={t} a={a('l13') + 0.15} top={200}>Mau jalan ke mana? 👇</Pide></>}>
    <Suelo m={M} c={c} t={t} mares={[[84.9, 96.6, -11.4, -0.6], [129, 141.2, 13.6, 24.6], [106, 122, -18, -11]]} ballenas={[[98, -13]]}>
      {n > 0.01 && <g>{HX.map((h) => n > h.r && <path key={h.k} d={h.d} fill={h.c} />)}{HX.map((h) => n > h.r && n < h.r + 0.09 && <path key={'b' + h.k} d={h.d} fill="#e9f8ff" opacity={0.85 * (1 - (n - h.r) / 0.09)} />)}{HX.map((h) => h.k % 9 === 0 && n > h.r + 0.12 && <path key={'v' + h.k} d={`M${h.x - 3},${h.y + 2}l3,-7l3,7z`} fill="#4f8a3a" stroke="#2c5522" strokeWidth={0.8} />)}</g>}
      <g opacity={1 - 0.0 * n}><Placa d={DD} fondo="#e9dcae" /></g>
      {u > 0.01 && t < V0 && <path d={`M${SBY[0]},${SBY[1]}L${X},${Y}`} stroke="#e4233b" strokeWidth={3.4} strokeDasharray="1 7" strokeLinecap="round" />}</Suelo>
    {t < a('l3') && (() => {const p = pr(mez(SBY[0], BJM[0], 0.5) + 28, mez(SBY[1], BJM[1], 0.5), 0); return <Svg><Barco t={t} x={p.x} y={p.y} s={1.2} /></Svg>;})()}
    {orden(its)}{[['SURABAYA', SBY], ['BANJARMASIN', BJM]].map(([k, p], i) => {const q = pr((p as number[])[0], (p as number[])[1] + (i ? -10 : 8), 0), v = Math.max(vis(t, a('l8') - 0.2, a('l10') - 0.2, 0.3, 0.2), i ? 0 : vis(t, a('l12') - 0.1, a('l13') - 0.4, 0.3, 0.2)); return <Etq key={i} x={cl(q.x, 180, 900)} y={q.y + (i ? -70 : 60)} v={v} tam={42}>{k as string}</Etq>;})}
  </Marco>;
};
export const Short17 = {Comp, DUR: T.DUR};
