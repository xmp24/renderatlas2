// Banderas y piezas extra para los Shorts LATAM (ve, kh, id) + templo de Angkor y volcán.
import React from 'react';
const O = '#1d1410';
const estrella = (x: number, y: number, r: number, g = 0) => 'M' + Array.from({length: 10}, (_, k) => {const a = ((-90 + g + k * 36) * Math.PI) / 180, q = k % 2 ? r * 0.39 : r; return `${(x + Math.cos(a) * q).toFixed(1)},${(y + Math.sin(a) * q).toFixed(1)}`;}).join('L') + 'Z';
export const VEF = (R: number) => <g><rect x={-R} y={-R} width={2 * R} height={2 * R / 3 + 0.5} fill="#ffcc00" /><rect x={-R} y={-R / 3} width={2 * R} height={2 * R / 3 + 0.5} fill="#00247d" /><rect x={-R} y={R / 3} width={2 * R} height={2 * R / 3} fill="#cf142b" />
  {Array.from({length: 8}, (_, k) => {const a = ((200 + k * 20) * Math.PI) / 180; return <path key={k} d={estrella(Math.cos(a) * R * 0.42, R * 0.12 + Math.sin(a) * R * 0.42, R * 0.075)} fill="#fff" />;})}</g>;
export const IDF = (R: number) => <g><rect x={-R} y={-R} width={2 * R} height={R + 0.5} fill="#e70011" /><rect x={-R} y={0} width={2 * R} height={R} fill="#fbfbf7" /></g>;
const angkor = (R: number, c: string) => <g fill={c}><rect x={-R * 0.62} y={R * 0.16} width={R * 1.24} height={R * 0.12} />{[-0.46, -0.23, 0, 0.23, 0.46].map((x, k) => {const h = k === 2 ? 0.62 : k % 2 ? 0.46 : 0.36; return <path key={k} d={`M${(x - 0.08) * R},${R * 0.16}L${(x - 0.06) * R},${R * (0.16 - h * 0.6)}Q${x * R},${-R * h} ${(x + 0.06) * R},${R * (0.16 - h * 0.6)}L${(x + 0.08) * R},${R * 0.16}Z`} />;})}</g>;
export const KHF = (R: number) => <g><rect x={-R} y={-R} width={2 * R} height={R / 2 + 0.5} fill="#032ea1" /><rect x={-R} y={-R / 2} width={2 * R} height={R + 0.5} fill="#e00025" /><rect x={-R} y={R / 2} width={2 * R} height={R / 2} fill="#032ea1" />{angkor(R * 0.75, '#fff')}</g>;
// templo de Angkor (piedra), pisa el suelo en y=0
export const Templo: React.FC<{t: number; s: number; k: number}> = ({t, s, k}) => {const m = Math.sin(t * 1.2 + k) * 1.5; return <g transform={`scale(${s}) rotate(${m * 0.3})`} stroke={O} strokeWidth={5} strokeLinejoin="round">
  <rect x={-90} y={-22} width={180} height={22} fill="#a89878" /><rect x={-74} y={-44} width={148} height={22} fill="#b8a888" />
  {[-56, -28, 0, 28, 56].map((x, j) => {const h = j === 2 ? 120 : j % 2 ? 92 : 74; return <path key={j} d={`M${x - 15},-44L${x - 11},${-44 - h * 0.55}Q${x},${-44 - h} ${x + 11},${-44 - h * 0.55}L${x + 15},-44Z`} fill={j === 2 ? '#c2b293' : '#b0a080'} />;})}
  {[-56, -28, 0, 28, 56].map((x, j) => <path key={'l' + j} d={`M${x - 9},-60H${x + 9}M${x - 7},-74H${x + 7}`} strokeWidth={3} />)}
  <path d="M-10,-22V-36Q0,-44 10,-36V-22Z" fill="#3a2c1c" /></g>;};
// volcán humeante (Indonesia)
export const Volcan: React.FC<{t: number; s: number; k: number}> = ({t, s, k}) => <g transform={`scale(${s})`} stroke={O} strokeWidth={5} strokeLinejoin="round">
  {[0, 1, 2].map((j) => {const f = (t * 0.6 + j / 3 + k * 0.17) % 1; return <circle key={j} cx={Math.sin(f * 5 + k) * 14} cy={-120 - f * 110} r={16 + f * 26} fill="#e8e4dc" opacity={1 - f} strokeWidth={3} />;})}
  <path d="M-110,0L-28,-112H28L110,0Z" fill="#6f8f45" /><path d="M-28,-112H28L44,-90Q20,-80 0,-92Q-22,-80 -46,-90Z" fill="#7b5a3a" strokeWidth={4} /><path d="M-14,-112Q0,-104 14,-112" fill="none" stroke="#ff7a1a" strokeWidth={7} />
  <path d="M-60,-10Q-50,-40 -40,-20M40,-14Q52,-42 60,-12" fill="none" stroke="#4f6d2f" strokeWidth={6} strokeLinecap="round" /></g>;
