// Banderas dibujadas dentro de un cuadrado [-R, R] (luego se recortan al círculo de la bola).
import React from 'react';
import {staticFile} from 'remotion';

export type Pais = 'mx' | 'es' | 'ar' | 'co' | 'br' | 'pe' | 'cl' | 'uy' | 'ec' | 'us' | 'ca' | 'fr' | 'it' | 'de' | 'jp' | Planeta;
// canal de planetas: mismas bolas, con textura de planeta en vez de bandera
export type Planeta = 'sol' | 'mercurio' | 'venus' | 'tierra' | 'luna' | 'marte' | 'jupiter' | 'saturno' | 'urano' | 'neptuno' | 'pluton';
export const PLANETAS: Planeta[] = ['sol', 'mercurio', 'venus', 'tierra', 'luna', 'marte', 'jupiter', 'saturno', 'urano', 'neptuno', 'pluton'];
export const esPlaneta = (p: string): p is Planeta => (PLANETAS as string[]).includes(p);

export const NOMBRES: Record<Pais, string> = {mx: 'MÉXICO', es: 'ESPAÑA', ar: 'ARGENTINA', co: 'COLOMBIA', br: 'BRASIL', pe: 'PERÚ', cl: 'CHILE', uy: 'URUGUAY', ec: 'ECUADOR', us: 'EE. UU.', ca: 'CANADÁ', fr: 'FRANCIA', it: 'ITALIA', de: 'ALEMANIA', jp: 'JAPÓN',
  sol: 'SOL', mercurio: 'MERCURIO', venus: 'VENUS', tierra: 'TIERRA', luna: 'LUNA', marte: 'MARTE', jupiter: 'JÚPITER', saturno: 'SATURNO', urano: 'URANO', neptuno: 'NEPTUNO', pluton: 'PLUTÓN'};

const O = '#1d1410';

export const Flag: React.FC<{p: Pais; R: number}> = ({p, R}) => {
  if (esPlaneta(p)) return <image href={staticFile(`fondos_planetas/${p}.png`)} x={-R} y={-R} width={2 * R} height={2 * R} preserveAspectRatio="xMidYMid slice" />;
  const S = 2 * R;
  const x0 = -R, y0 = -R;
  switch (p) {
    case 'mx':
      return (
        <g>
          <rect x={x0} y={y0} width={S / 3} height={S} fill="#006847" />
          <rect x={x0 + S / 3} y={y0} width={S / 3} height={S} fill="#ffffff" />
          <rect x={x0 + (2 * S) / 3} y={y0} width={S / 3} height={S} fill="#ce1126" />
          {/* escudo simplificado: águila sobre nopal */}
          <g transform={`translate(0 ${-R * 0.62}) scale(0.8)`}>
            <path d={`M${-R * 0.16} ${R * 0.12} q${R * 0.16} ${R * 0.12} ${R * 0.32} 0`} stroke="#3a7d2c" strokeWidth={R * 0.05} fill="none" />
            <ellipse cx={0} cy={-R * 0.02} rx={R * 0.12} ry={R * 0.09} fill="#8a5a2b" stroke={O} strokeWidth={R * 0.02} />
            <circle cx={R * 0.08} cy={-R * 0.1} r={R * 0.045} fill="#8a5a2b" stroke={O} strokeWidth={R * 0.015} />
          </g>
        </g>
      );
    case 'es':
      return (
        <g>
          <rect x={x0} y={y0} width={S} height={S} fill="#c60b1e" />
          <rect x={x0} y={y0 + S / 4} width={S} height={S / 2} fill="#ffc400" />
          <g transform={`translate(${-R * 0.72} ${R * 0.05}) scale(0.8)`}>
            <rect x={-R * 0.1} y={-R * 0.13} width={R * 0.2} height={R * 0.24} rx={R * 0.05} fill="#c60b1e" stroke={O} strokeWidth={R * 0.02} />
            <rect x={-R * 0.13} y={-R * 0.2} width={R * 0.26} height={R * 0.07} rx={R * 0.02} fill="#e8a317" stroke={O} strokeWidth={R * 0.015} />
          </g>
        </g>
      );
    case 'ar':
      return (
        <g>
          <rect x={x0} y={y0} width={S} height={S} fill="#74acdf" />
          <rect x={x0} y={y0 + S / 3} width={S} height={S / 3} fill="#ffffff" />
          <g transform={`translate(0 ${R * 0.2})`}>
            {Array.from({length: 16}).map((_, i) => {
              const a = (i / 16) * Math.PI * 2;
              return <line key={i} x1={Math.cos(a) * R * 0.1} y1={Math.sin(a) * R * 0.1} x2={Math.cos(a) * R * 0.17} y2={Math.sin(a) * R * 0.17} stroke="#f6b40e" strokeWidth={R * 0.03} />;
            })}
            <circle r={R * 0.1} fill="#f6b40e" stroke="#85340a" strokeWidth={R * 0.015} />
          </g>
        </g>
      );
    case 'co':
      return (
        <g>
          <rect x={x0} y={y0} width={S} height={S / 2} fill="#fcd116" />
          <rect x={x0} y={y0 + S / 2} width={S} height={S / 4} fill="#003893" />
          <rect x={x0} y={y0 + (3 * S) / 4} width={S} height={S / 4} fill="#ce1126" />
        </g>
      );
    case 'br':
      return (
        <g>
          <rect x={x0} y={y0} width={S} height={S} fill="#009b3a" />
          <polygon points={`0,${-R * 0.72} ${R * 0.95},0 0,${R * 0.72} ${-R * 0.95},0`} fill="#fedf00" stroke={O} strokeWidth={R * 0.015} />
          <circle r={R * 0.4} fill="#002776" stroke={O} strokeWidth={R * 0.015} />
          <path d={`M${-R * 0.4} ${-R * 0.04} Q0 ${-R * 0.22} ${R * 0.4} ${R * 0.1}`} stroke="#ffffff" strokeWidth={R * 0.07} fill="none" />
        </g>
      );
    case 'pe':
      return (
        <g>
          <rect x={x0} y={y0} width={S} height={S} fill="#ffffff" />
          <rect x={x0} y={y0} width={S / 3} height={S} fill="#d91023" />
          <rect x={x0 + (2 * S) / 3} y={y0} width={S / 3} height={S} fill="#d91023" />
        </g>
      );
    case 'cl': {
      const st = (cx: number, cy: number, r: number) =>
        Array.from({length: 10}).map((_, i) => {
          const a = -Math.PI / 2 + (i * Math.PI) / 5;
          const rr = i % 2 ? r * 0.4 : r;
          return `${cx + Math.cos(a) * rr},${cy + Math.sin(a) * rr}`;
        }).join(' ');
      return (
        <g>
          <rect x={x0} y={y0} width={S} height={S / 2} fill="#ffffff" />
          <rect x={x0} y={0} width={S} height={S / 2} fill="#d52b1e" />
          <rect x={x0} y={y0} width={S * 0.45} height={S / 2} fill="#0039a6" />
          <polygon points={st(x0 + S * 0.225 + R * 0.12, y0 + S / 4 + R * 0.12, R * 0.2)} fill="#ffffff" />
        </g>
      );
    }
    case 'uy':
      return (
        <g>
          <rect x={x0} y={y0} width={S} height={S} fill="#ffffff" />
          {[1, 3, 5, 7].map((k) => (
            <rect key={k} x={x0} y={y0 + (k * S) / 9} width={S} height={S / 9} fill="#0038a8" />
          ))}
          <rect x={x0} y={y0} width={S * 0.5} height={(S * 5) / 9} fill="#ffffff" />
          <g transform={`translate(${x0 + S * 0.25 + R * 0.15} ${y0 + (S * 5) / 18 + R * 0.1})`}>
            {Array.from({length: 16}).map((_, i) => {
              const a = (i / 16) * Math.PI * 2;
              return <line key={i} x1={Math.cos(a) * R * 0.1} y1={Math.sin(a) * R * 0.1} x2={Math.cos(a) * R * 0.18} y2={Math.sin(a) * R * 0.18} stroke="#fcd116" strokeWidth={R * 0.035} />;
            })}
            <circle r={R * 0.1} fill="#fcd116" stroke="#7b3f00" strokeWidth={R * 0.015} />
          </g>
        </g>
      );
    case 'ec':
      return (
        <g>
          <rect x={x0} y={y0} width={S} height={S / 2} fill="#ffdd00" />
          <rect x={x0} y={0} width={S} height={S / 4} fill="#034ea2" />
          <rect x={x0} y={S / 4} width={S} height={S / 4} fill="#ed1c24" />
          <g transform={`translate(0 ${-R * 0.5}) scale(1.25)`}>
            <path d={`M${-R * 0.22} ${-R * 0.1} q${R * 0.22} ${-R * 0.12} ${R * 0.44} 0`} stroke="#1d1410" strokeWidth={R * 0.05} fill="none" />
            <ellipse rx={R * 0.13} ry={R * 0.17} fill="#6fb3e0" stroke="#1d1410" strokeWidth={R * 0.02} />
            <path d={`M${-R * 0.13} ${-R * 0.2} q${R * 0.13} ${-R * 0.12} ${R * 0.26} 0`} stroke="#5a3a1a" strokeWidth={R * 0.04} fill="none" />
          </g>
        </g>
      );
    case 'us':
      return (
        <g>
          <rect x={x0} y={y0} width={S} height={S} fill="#ffffff" />
          {Array.from({length: 7}).map((_, k) => (
            <rect key={k} x={x0} y={y0 + (2 * k * S) / 13} width={S} height={S / 13} fill="#b22234" />
          ))}
          <rect x={x0} y={y0} width={S * 0.5} height={(S * 7) / 13} fill="#3c3b6e" />
          {Array.from({length: 12}).map((_, k) => (
            <circle key={k} cx={x0 + S * 0.08 + (k % 4) * S * 0.1 + (Math.floor(k / 4) % 2) * S * 0.05 + R * 0.12} cy={y0 + S * 0.08 + Math.floor(k / 4) * S * 0.12 + R * 0.12} r={R * 0.035} fill="#ffffff" />
          ))}
        </g>
      );
    case 'ca':
      return (
        <g>
          <rect x={x0} y={y0} width={S} height={S} fill="#ffffff" />
          <rect x={x0} y={y0} width={S * 0.22} height={S} fill="#d52b1e" />
          <rect x={x0 + S * 0.78} y={y0} width={S * 0.22} height={S} fill="#d52b1e" />
          <path
            transform={`translate(0 ${-R * 0.05}) scale(${R / 100})`}
            d="M0 -44 L8 -28 L18 -32 L14 -6 L28 -20 L32 -12 L44 -16 L38 2 L46 8 L20 26 L24 36 L2 32 L2 52 L-2 52 L-2 32 L-24 36 L-20 26 L-46 8 L-38 2 L-44 -16 L-32 -12 L-28 -20 L-14 -6 L-18 -32 L-8 -28 Z"
            fill="#d52b1e"
          />
        </g>
      );
    case 'fr':
      return (
        <g>
          <rect x={x0} y={y0} width={S / 3} height={S} fill="#0055a4" />
          <rect x={x0 + S / 3} y={y0} width={S / 3} height={S} fill="#ffffff" />
          <rect x={x0 + (2 * S) / 3} y={y0} width={S / 3} height={S} fill="#ef4135" />
        </g>
      );
    case 'it':
      return (
        <g>
          <rect x={x0} y={y0} width={S / 3} height={S} fill="#009246" />
          <rect x={x0 + S / 3} y={y0} width={S / 3} height={S} fill="#ffffff" />
          <rect x={x0 + (2 * S) / 3} y={y0} width={S / 3} height={S} fill="#ce2b37" />
        </g>
      );
    case 'de':
      return (
        <g>
          <rect x={x0} y={y0} width={S} height={S / 3} fill="#1a1a1a" />
          <rect x={x0} y={y0 + S / 3} width={S} height={S / 3} fill="#dd0000" />
          <rect x={x0} y={y0 + (2 * S) / 3} width={S} height={S / 3} fill="#ffce00" />
        </g>
      );
    case 'jp':
      return (
        <g>
          <rect x={x0} y={y0} width={S} height={S} fill="#ffffff" />
          <circle cx={0} cy={R * 0.02} r={R * 0.42} fill="#bc002d" />
        </g>
      );
  }
};
