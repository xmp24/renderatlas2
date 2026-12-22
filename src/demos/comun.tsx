// Piezas comunes de las maquetas de canales nuevos.
import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';
import DUR from './duraciones.json';
import {O} from '../comun/ui';

export const FPS = 30;
const D = DUR as Record<string, number>;

export type Linea = {id?: string; quien: string; antes?: number; cara?: string; dur?: number};
export type Tiempo = Linea & {t0: number; t1: number};

// Coloca las líneas una detrás de otra. `antes` = pausa antes de la línea.
export const cronometrar = (lineas: Linea[], inicio = 0.6, gap = 0.25): Tiempo[] => {
  let t = inicio;
  return lineas.map((l) => {
    t += l.antes ?? 0;
    const d = l.id ? D[l.id] : l.dur ?? 1.2;
    const r = {...l, t0: t, t1: t + d};
    t += d + gap;
    return r;
  });
};
export const fin = (ts: Tiempo[], cola = 2) => Math.ceil((ts[ts.length - 1].t1 + cola) * FPS);

// Boca: abre y cierra mientras habla.
export const bocaDe = (t: number, ts: Tiempo[], quien: string) => {
  const l = ts.find((x) => x.quien === quien && x.id && t >= x.t0 && t <= x.t1);
  if (!l) return {habla: false, boca: 0, linea: null as Tiempo | null};
  const k = 0.45 + 0.35 * Math.sin(t * 23) + 0.2 * Math.sin(t * 37 + 1);
  return {habla: true, boca: Math.max(0.1, Math.min(1, k)), linea: l};
};

export const Voces: React.FC<{demo: string; ts: Tiempo[]}> = ({demo, ts}) => (
  <>
    {ts.filter((l) => l.id).map((l) => (
      <Sequence key={l.id} from={Math.round(l.t0 * FPS)}>
        <Audio src={staticFile(`demos/${demo}/${l.id}.wav`)} />
      </Sequence>
    ))}
  </>
);

export const Sfx: React.FC<{t: number; n: string; vol?: number}> = ({t, n, vol = 0.6}) => (
  <Sequence from={Math.max(0, Math.round(t * FPS))}>
    <Audio src={staticFile(`sfx/${n}.wav`)} volume={vol} />
  </Sequence>
);

// Etiqueta "DATO REAL" que entra rebotando.
export const Dato: React.FC<{t: number; t0: number; t1: number; texto: string; x?: number; y?: number}> = ({t, t0, t1, texto, x = 960, y = 120}) => {
  if (t < t0 || t > t1 + 0.3) return null;
  const a = Math.min(1, (t - t0) / 0.25), b = Math.max(0, Math.min(1, (t1 + 0.3 - t) / 0.3));
  const s = a < 1 ? 0.6 + 0.5 * a - 0.1 * Math.sin(a * Math.PI) : 1;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,0) scale(${s})`, opacity: Math.min(a, b), display: 'flex', alignItems: 'center', gap: 18, background: '#fff8e6', border: `6px solid ${O}`, borderRadius: 26, padding: '12px 30px 8px', boxShadow: `0 8px 0 ${O}`, whiteSpace: 'nowrap'}}>
      <span style={{fontFamily: 'Luckiest Guy', fontSize: 34, color: '#fff', background: '#2f7df6', border: `4px solid ${O}`, borderRadius: 14, padding: '6px 14px 0'}}>DATO REAL</span>
      <span style={{fontFamily: 'Rubik', fontWeight: 900, fontSize: 40, color: O}}>{texto}</span>
    </div>
  );
};

// Título grande de entrada.
export const Titulo: React.FC<{t: number; arriba: string; abajo: string; hasta?: number; color?: string}> = ({t, arriba, abajo, hasta = 2.4, color = '#ffd23f'}) => {
  if (t > hasta + 0.4) return null;
  const a = Math.min(1, t / 0.3), b = Math.max(0, Math.min(1, (hasta + 0.4 - t) / 0.4));
  const s = 0.7 + 0.3 * a + 0.04 * Math.sin(a * Math.PI);
  return (
    <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: b, transform: `scale(${s})`, background: `rgba(0,0,0,${0.35 * b})`}}>
      <div style={{fontFamily: 'Luckiest Guy', fontSize: 130, lineHeight: 1, color, WebkitTextStroke: `11px ${O}`, paintOrder: 'stroke fill', textShadow: `0 12px 0 ${O}`, letterSpacing: 4, textAlign: 'center'}}>{arriba}</div>
      <div style={{marginTop: 26, fontFamily: 'Luckiest Guy', fontSize: 64, color: '#fff', background: '#ff3b1f', border: `7px solid ${O}`, borderRadius: 60, padding: '12px 44px 2px', boxShadow: `0 8px 0 ${O}`}}>{abajo}</div>
    </div>
  );
};

// Cartelito "MAQUETA" en la esquina.
export const Maqueta: React.FC<{texto: string}> = ({texto}) => (
  <div style={{position: 'absolute', right: 28, top: 24, fontFamily: 'Luckiest Guy', fontSize: 28, color: '#fff', background: 'rgba(29,20,16,0.75)', borderRadius: 14, padding: '10px 18px 4px', letterSpacing: 2}}>MAQUETA · {texto}</div>
);

// Nombre del personaje cuando habla por primera vez.
export const Etiqueta: React.FC<{t: number; t0: number; x: number; y: number; nombre: string; color: string}> = ({t, t0, x, y, nombre, color}) => {
  const d = t - t0;
  if (d < 0 || d > 2.2) return null;
  const a = Math.min(1, d / 0.2), b = Math.min(1, (2.2 - d) / 0.3);
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,0) scale(${0.7 + 0.3 * a})`, opacity: Math.min(a, b), fontFamily: 'Luckiest Guy', fontSize: 40, color: '#fff', background: color, border: `5px solid ${O}`, borderRadius: 18, padding: '8px 20px 2px', boxShadow: `0 6px 0 ${O}`, whiteSpace: 'nowrap'}}>{nombre}</div>
  );
};

// Una bola dibujada en (x, y) de la pantalla, con bote mientras habla y parpadeo.
import {Ball, Cara} from '../Ball';
import {Pais} from '../flags';
export const Bola: React.FC<{t: number; x: number; y: number; R: number; p?: Pais; cara?: Cara; habla?: boolean; boca?: number; mirar?: number; relleno?: (R: number) => React.ReactNode; semilla?: number; sx?: number; sy?: number; rot?: number; sudor?: number; delante?: (R: number) => React.ReactNode; detras?: (R: number) => React.ReactNode; manos?: number; agita?: boolean; giro?: number; ira?: number; rojos?: boolean; ojos?: number}> = ({t, x, y, R, p = 'es', cara = 'neutral', habla = false, boca = 0, mirar = 0, relleno, semilla = 0, sx = 1, sy = 1, rot = 0, sudor = 0, delante, detras, manos, agita, giro, ira, rojos, ojos}) => {
  const ciclo = (t + semilla * 0.37) % 3.7;
  const parp = ciclo < 0.12 ? Math.sin((ciclo / 0.12) * Math.PI) : 0;
  const bote = habla ? Math.abs(Math.sin(t * 7)) * R * 0.06 : Math.sin(t * 2 + semilla) * R * 0.015;
  const m = R * 1.9;
  return (
    <svg style={{position: 'absolute', left: x - m, top: y - m, width: m * 2, height: m * 2, overflow: 'visible'}} viewBox={`${-m} ${-m} ${m * 2} ${m * 2}`}>
      <g transform={`translate(0 ${-bote}) rotate(${rot}) scale(${sx} ${sy})`}>
        {detras?.(R)}
        <Ball p={p} R={R} cara={cara} mirar={mirar} hablando={habla} boca={boca} parpadeo={parp} sudor={sudor} t={t} semilla={semilla} relleno={relleno} giro={giro} ira={ira} rojos={rojos} ojos={ojos} />
        {delante?.(R)}
        {manos !== undefined && [-1, 1].map((l) => {
          // 0 = en reposo a los lados, 1 = levantadas (susto / gesto)
          const mv = habla || agita ? Math.sin(t * (agita ? 14 : 6) + l * 1.3) * R * (agita ? 0.12 : 0.06) : Math.sin(t * 2 + l) * R * 0.02;
          const hx = l * R * (1.08 + manos * 0.12), hy = R * (0.5 - manos * 0.85) + mv;
          return <circle key={l} cx={hx} cy={hy} r={R * 0.17} fill="#fff" stroke="#1d1410" strokeWidth={R * 0.055} />;
        })}
      </g>
    </svg>
  );
};

// Cámara suave: se acerca un poco a quien habla. pos[quien] = [x, y]. Promedia en ±0.5 s para que no dé tirones.
export const camara = (t: number, ts: Tiempo[], pos: Record<string, [number, number]>, z = 1.12) => {
  let sx = 0, sy = 0, sz = 0, n = 0;
  for (let k = -12; k <= 12; k++) {
    const u = t + k * 0.04;
    const l = ts.find((x) => x.id && u >= x.t0 - 0.2 && u <= x.t1 + 0.3 && pos[x.quien]);
    const w = Math.exp(-(k * k) / 50);
    if (l) {
      const [px, py] = pos[l.quien];
      sx += (960 + (px - 960) * 0.45) * w; sy += (540 + (py - 540) * 0.35) * w; sz += z * w;
    } else {
      sx += 960 * w; sy += 540 * w; sz += 1 * w;
    }
    n += w;
  }
  const zz = sz / n;
  let cx = sx / n, cy = sy / n;
  cx = Math.max(960 / zz, Math.min(1920 - 960 / zz, cx));
  cy = Math.max(540 / zz, Math.min(1080 - 540 / zz, cy));
  return {transform: `scale(${zz}) translate(${960 / zz - cx}px, ${540 / zz - cy}px)`, transformOrigin: '0 0'};
};

// Sello "¡ELIMINADO!"
export const Sello: React.FC<{t: number; t0: number; texto: string; x?: number; y?: number}> = ({t, t0, texto, x = 960, y = 470}) => {
  const d = t - t0;
  if (d < 0 || d > 2.4) return null;
  const s = d < 0.18 ? 2.2 - (d / 0.18) * 1.2 : 1;
  const o = Math.min(1, (2.4 - d) / 0.3);
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(-8deg) scale(${s})`, opacity: o, fontFamily: 'Luckiest Guy', fontSize: 96, color: '#ff2a1a', border: '12px solid #ff2a1a', borderRadius: 24, padding: '16px 40px 4px', background: 'rgba(255,255,255,0.85)', whiteSpace: 'pre-line', textAlign: 'center', lineHeight: 1.05}}>{texto}</div>
  );
};
