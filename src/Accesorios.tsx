// Accesorios fijos de cada país (en coordenadas de la bola: centro 0,0, radio R). Se dibujan encima de la cara.
import React from 'react';
import {Pais} from './flags';

const O = '#1d1410';
export type Accesorio = 'vaquero' | 'sombrero' | 'boina' | 'gorro' | 'vueltiao' | 'gafasSol' | 'gafas' | 'abanico';
export const ACCESORIOS: Partial<Record<Pais, Accesorio[]>> = {
  us: ['vaquero'],
  mx: ['sombrero'],
  fr: ['boina'],
  ca: ['gorro'],
  co: ['vueltiao'],
  ar: ['gafasSol'],
  jp: ['gafas'],
  es: ['abanico'],
};

const Pieza: React.FC<{q: Accesorio; R: number; t: number}> = ({q, R, t}) => {
  const w = R * 0.07;
  const ex = R * 0.3, ey = -R * 0.06;
  switch (q) {
    case 'vaquero':
      return (
        <g transform={`rotate(-8 0 ${-R})`}>
          <path d={`M${-R * 0.5} ${-R * 0.86} Q${-R * 0.52} ${-R * 1.42} ${-R * 0.18} ${-R * 1.36} Q0 ${-R * 1.24} ${R * 0.18} ${-R * 1.36} Q${R * 0.52} ${-R * 1.42} ${R * 0.5} ${-R * 0.86} Z`} fill="#b07a45" stroke={O} strokeWidth={w} strokeLinejoin="round" />
          <path d={`M${-R * 0.5} ${-R * 0.98} Q0 ${-R * 0.9} ${R * 0.5} ${-R * 0.98} L${R * 0.5} ${-R * 0.86} Q0 ${-R * 0.78} ${-R * 0.5} ${-R * 0.86} Z`} fill="#3a4ea0" stroke={O} strokeWidth={w * 0.6} />
          <path d={`M${-R * 1.02} ${-R * 0.92} Q${-R * 0.9} ${-R * 0.7} 0 ${-R * 0.72} Q${R * 0.9} ${-R * 0.7} ${R * 1.02} ${-R * 0.92} Q${R * 0.75} ${-R * 0.82} 0 ${-R * 0.86} Q${-R * 0.75} ${-R * 0.82} ${-R * 1.02} ${-R * 0.92} Z`} fill="#c48a52" stroke={O} strokeWidth={w} strokeLinejoin="round" />
        </g>
      );
    case 'sombrero':
      return (
        <g transform={`rotate(6 0 ${-R})`}>
          <ellipse cx={0} cy={-R * 0.8} rx={R * 1.2} ry={R * 0.2} fill="#e8c873" stroke={O} strokeWidth={w} />
          <path d={`M${-R * 0.42} ${-R * 0.84} Q${-R * 0.35} ${-R * 1.55} 0 ${-R * 1.6} Q${R * 0.35} ${-R * 1.55} ${R * 0.42} ${-R * 0.84} Z`} fill="#efd488" stroke={O} strokeWidth={w} strokeLinejoin="round" />
          <path d={`M${-R * 0.42} ${-R * 0.98} Q0 ${-R * 0.9} ${R * 0.42} ${-R * 0.98} L${R * 0.4} ${-R * 0.88} Q0 ${-R * 0.8} ${-R * 0.4} ${-R * 0.88} Z`} fill="#c8302a" stroke={O} strokeWidth={w * 0.5} />
          <ellipse cx={0} cy={-R * 0.8} rx={R * 1.2} ry={R * 0.2} fill="none" stroke="#2f8a3e" strokeWidth={w * 0.6} strokeDasharray={`${R * 0.12} ${R * 0.1}`} opacity={0.8} />
        </g>
      );
    case 'boina':
      return (
        <g transform={`rotate(-14 0 ${-R})`}>
          <path d={`M${-R * 0.72} ${-R * 0.72} Q${-R * 0.85} ${-R * 1.12} ${-R * 0.1} ${-R * 1.16} Q${R * 0.75} ${-R * 1.16} ${R * 0.76} ${-R * 0.78} Q0 ${-R * 0.66} ${-R * 0.72} ${-R * 0.72} Z`} fill="#22264a" stroke={O} strokeWidth={w} strokeLinejoin="round" />
          <rect x={-R * 0.05} y={-R * 1.3} width={R * 0.1} height={R * 0.16} rx={R * 0.04} fill="#22264a" stroke={O} strokeWidth={w * 0.6} />
        </g>
      );
    case 'gorro':
      return (
        <g>
          <path d={`M${-R * 0.82} ${-R * 0.5} Q${-R * 0.8} ${-R * 1.22} 0 ${-R * 1.24} Q${R * 0.8} ${-R * 1.22} ${R * 0.82} ${-R * 0.5} Z`} fill="#d93b2b" stroke={O} strokeWidth={w} strokeLinejoin="round" />
          <path d={`M${-R * 0.86} ${-R * 0.46} Q0 ${-R * 0.68} ${R * 0.86} ${-R * 0.46} L${R * 0.84} ${-R * 0.64} Q0 ${-R * 0.86} ${-R * 0.84} ${-R * 0.64} Z`} fill="#f4efe6" stroke={O} strokeWidth={w * 0.7} />
          <circle cx={Math.sin(t * 5) * R * 0.04} cy={-R * 1.3} r={R * 0.16} fill="#f4efe6" stroke={O} strokeWidth={w * 0.7} />
        </g>
      );
    case 'vueltiao':
      return (
        <g transform={`rotate(-5 0 ${-R})`}>
          <ellipse cx={0} cy={-R * 0.84} rx={R * 1.0} ry={R * 0.17} fill="#f3ead5" stroke={O} strokeWidth={w} />
          {[-0.85, -0.55, 0.55, 0.85].map((k) => (
            <line key={k} x1={k * R} y1={-R * 0.84 - R * 0.13 * Math.sqrt(1 - k * k)} x2={k * R} y2={-R * 0.84 + R * 0.13 * Math.sqrt(1 - k * k)} stroke={O} strokeWidth={w * 0.6} />
          ))}
          <path d={`M${-R * 0.42} ${-R * 0.86} L${-R * 0.36} ${-R * 1.22} Q0 ${-R * 1.3} ${R * 0.36} ${-R * 1.22} L${R * 0.42} ${-R * 0.86} Z`} fill="#f3ead5" stroke={O} strokeWidth={w} strokeLinejoin="round" />
          {[-0.98, -1.1].map((y) => (
            <path key={y} d={`M${-R * 0.4} ${y * R} Q0 ${(y + 0.05) * R} ${R * 0.4} ${y * R}`} stroke={O} strokeWidth={w * 0.6} fill="none" />
          ))}
        </g>
      );
    case 'gafasSol':
      return (
        <g>
          {[-1, 1].map((s) => (
            <g key={s}>
              <circle cx={s * ex} cy={ey} r={R * 0.31} fill="#141822" fillOpacity={0.38} stroke={O} strokeWidth={w * 1.15} />
              <path d={`M${s * ex - R * 0.16} ${ey - R * 0.08} L${s * ex - R * 0.02} ${ey - R * 0.22}`} stroke="#fff" strokeWidth={w * 0.7} strokeLinecap="round" opacity={0.75} />
            </g>
          ))}
          <path d={`M${-ex + R * 0.29} ${ey - R * 0.04} Q0 ${ey - R * 0.12} ${ex - R * 0.29} ${ey - R * 0.04}`} stroke={O} strokeWidth={w} fill="none" />
          <line x1={-ex - R * 0.3} y1={ey - R * 0.04} x2={-R * 0.92} y2={ey - R * 0.12} stroke={O} strokeWidth={w * 0.9} />
          <line x1={ex + R * 0.3} y1={ey - R * 0.04} x2={R * 0.92} y2={ey - R * 0.12} stroke={O} strokeWidth={w * 0.9} />
        </g>
      );
    case 'gafas':
      return (
        <g>
          {[-1, 1].map((s) => (
            <circle key={s} cx={s * ex} cy={ey} r={R * 0.3} fill="#cfe8ff" fillOpacity={0.12} stroke={O} strokeWidth={w * 0.6} />
          ))}
          <line x1={-ex + R * 0.3} y1={ey} x2={ex - R * 0.3} y2={ey} stroke={O} strokeWidth={w * 0.6} />
        </g>
      );
    case 'abanico': {
      const ab = 0.5 + 0.5 * Math.sin(t * 7);
      return (
        <g transform={`translate(${R * 1.14} ${R * 0.32}) rotate(${-10 + ab * 14})`}>
          {Array.from({length: 7}).map((_, k) => {
            const a = (-70 + k * (140 / 6)) * (Math.PI / 180);
            return <path key={k} d={`M0 0 L${Math.sin(a - 0.12) * R * 0.62} ${-Math.cos(a - 0.12) * R * 0.62} L${Math.sin(a + 0.12) * R * 0.62} ${-Math.cos(a + 0.12) * R * 0.62} Z`} fill={k % 2 ? '#f6c400' : '#c60b1e'} stroke={O} strokeWidth={w * 0.5} strokeLinejoin="round" />;
          })}
          <circle r={R * 0.06} fill="#6b4220" stroke={O} strokeWidth={w * 0.5} />
        </g>
      );
    }
  }
};

export const Accesorios: React.FC<{p: Pais; R: number; t: number; sin?: Accesorio[]}> = ({p, R, t, sin}) => (
  <>
    {(ACCESORIOS[p] ?? []).filter((q) => !sin?.includes(q)).map((q) => (
      <Pieza key={q} q={q} R={R} t={t} />
    ))}
  </>
);
