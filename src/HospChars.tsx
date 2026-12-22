// Boda Colombia: countryball characters (exact SVG flags, shading, expressive eyes, accessories)
import React from 'react';

export const INK = '#1b1430';
export type Expr = 'normal' | 'happy' | 'sad' | 'cry' | 'shock' | 'angry' | 'furious' | 'smug' | 'scared' | 'laugh' | 'proud' | 'dead' | 'calm';
const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));

// ---------------------------------------------------------------- flags (drawn in a w x h box at 0,0)
const star = (cx: number, cy: number, r: number) => {
  let d = '';
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.382 : r;
    d += (i ? 'L' : 'M') + (cx + rr * Math.cos(a)).toFixed(2) + ',' + (cy + rr * Math.sin(a)).toFixed(2);
  }
  return d + 'Z';
};
export const starPath = (cx: number, cy: number, r: number) => star(cx, cy, r);

// ---------------------------------------------------------------- color stripping (red / blue leave the flags)
export type StripV = {red: number; blue: number; green?: number};
export const StripCtx = React.createContext<StripV>({red: 0, blue: 0, green: 0});
const hexRgb = (hx: string) => { let h = hx.slice(1); if (h.length === 3) h = h.split('').map((c) => c + c).join(''); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); };
export const colorClass = (hx: string): 'red' | 'blue' | 'green' | '' => {
  if (!hx || hx[0] !== '#') return '';
  const [r, g, b] = hexRgb(hx).map((v) => v / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  const s = mx ? d / mx : 0; let hu = 0;
  if (d) { hu = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; hu = (hu * 60 + 360) % 360; }
  if (s > 0.45 && mx > 0.3 && (hu <= 20 || hu >= 330)) return 'red';
  if (s > 0.35 && mx > 0.18 && hu >= 190 && hu <= 260) return 'blue';
  if (s > 0.28 && mx > 0.15 && hu >= 75 && hu <= 175) return 'green';
  return '';
};
export const strip = (hx: string, st: StripV) => {
  const k = colorClass(hx); const a = k === 'red' ? st.red : k === 'blue' ? st.blue : k === 'green' ? (st.green || 0) : 0;
  if (a <= 0) return hx;
  const [r, g, b] = hexRgb(hx), W = [247, 247, 242];
  const m = (x: number, y: number) => Math.round(x + (y - x) * Math.min(1, a));
  return `rgb(${m(r, W[0])},${m(g, W[1])},${m(b, W[2])})`;
};
export const Flag: React.FC<{c: string; w: number; h: number}> = ({c, w, h}) => {
  const st = React.useContext(StripCtx);
  const K = (hx: string) => strip(hx, st);
  switch (c) {
    case 'IN': {
      const cx = w / 2, cy = h / 2, r = (h / 3) * 0.42;
      return <g>
        <rect width={w} height={h / 3 + 0.5} fill={K("#FF9933")} /><rect y={h / 3} width={w} height={h / 3 + 0.5} fill={K("#FFFFFF")} /><rect y={(2 * h) / 3} width={w} height={h / 3} fill={K("#138808")} />
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={K("#000080")} strokeWidth={r * 0.11} />
        <circle cx={cx} cy={cy} r={r * 0.17} fill={K("#000080")} />
        {Array.from({length: 24}, (_, i) => { const a = (i * Math.PI) / 12; return <line key={i} x1={cx} y1={cy} x2={cx + Math.cos(a) * r} y2={cy + Math.sin(a) * r} stroke={K("#000080")} strokeWidth={r * 0.045} />; })}
      </g>;
    }
    case 'CH': return <g><rect width={w} height={h} fill={K("#DA291C")} /><rect x={w / 2 - h * 0.1} y={h * 0.2} width={h * 0.2} height={h * 0.6} fill={K("#fff")} /><rect x={w / 2 - h * 0.3} y={h * 0.4} width={h * 0.6} height={h * 0.2} fill={K("#fff")} /></g>;
    case 'KR': {
      const cx = w / 2, cy = h / 2, r = h * 0.25;
      const tri = (x: number, y: number, a: number, pat: number[]) => <g transform={`translate(${x},${y}) rotate(${a})`}>{pat.map((b, i) => b ? <rect key={i} x={-h * 0.125} y={-h * 0.09 + i * h * 0.065} width={h * 0.25} height={h * 0.042} fill={K("#000")} /> : <g key={i}><rect x={-h * 0.125} y={-h * 0.09 + i * h * 0.065} width={h * 0.105} height={h * 0.042} fill={K("#000")} /><rect x={h * 0.02} y={-h * 0.09 + i * h * 0.065} width={h * 0.105} height={h * 0.042} fill={K("#000")} /></g>)}</g>;
      return <g><rect width={w} height={h} fill={K("#fff")} />
        <g transform={`translate(${cx},${cy}) rotate(33.7)`}>
          <path d={`M${-r},0 A${r},${r} 0 0 1 ${r},0 A${r / 2},${r / 2} 0 0 1 0,0 A${r / 2},${r / 2} 0 0 0 ${-r},0 Z`} fill={K("#CD2E3A")} />
          <path d={`M${-r},0 A${r},${r} 0 0 0 ${r},0 A${r / 2},${r / 2} 0 0 0 0,0 A${r / 2},${r / 2} 0 0 1 ${-r},0 Z`} fill={K("#0047A0")} />
        </g>
        {tri(cx - h * 0.5, cy - h * 0.3, -56.3, [1, 1, 1])}{tri(cx + h * 0.5, cy + h * 0.3, -56.3, [0, 0, 0])}
        {tri(cx + h * 0.5, cy - h * 0.3, 56.3, [1, 0, 1])}{tri(cx - h * 0.5, cy + h * 0.3, 56.3, [0, 1, 0])}
      </g>;
    }
    case 'SA': return <g><rect width={w} height={h} fill={K("#006C35")} />
      <path d={`M${w * 0.3},${h * 0.2} q${w * 0.035},${-h * 0.08} ${w * 0.07},0 t${w * 0.07},0 t${w * 0.07},0 t${w * 0.07},0 t${w * 0.07},0 M${w * 0.33},${h * 0.12} v${h * 0.08} M${w * 0.47},${h * 0.1} v${h * 0.1} M${w * 0.61},${h * 0.1} v${h * 0.1}`} stroke={K("#fff")} strokeWidth={h * 0.03} fill="none" strokeLinecap="round" />
      <path d={`M${w * 0.3},${h * 0.8} H${w * 0.68} l${w * 0.04},${-h * 0.03} M${w * 0.34},${h * 0.76} v${h * 0.08}`} stroke={K("#fff")} strokeWidth={h * 0.035} fill="none" strokeLinecap="round" /></g>;
    case 'ID': return <g><rect width={w} height={h / 2 + 0.5} fill={K("#E70011")} /><rect y={h / 2} width={w} height={h / 2} fill={K("#FFFFFF")} /></g>;
    case 'JP': return <g><rect width={w} height={h} fill={K("#FFFFFF")} /><circle cx={w / 2} cy={h / 2} r={h * 0.3} fill={K("#BC002D")} /></g>;
    case 'UK': {
      // 60x30 union jack scaled into w x h
      return <g transform={`scale(${w / 60},${h / 30})`}>
        <rect width={60} height={30} fill={K("#012169")} />
        <path d="M0,0 L60,30 M60,0 L0,30" stroke={K("#FFFFFF")} strokeWidth={6} />
        <clipPath id="ukc"><path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z" /></clipPath>
        <path d="M0,0 L60,30 M60,0 L0,30" clipPath="url(#ukc)" stroke={K("#C8102E")} strokeWidth={4} />
        <path d="M30,0 v30 M0,15 h60" stroke={K("#FFFFFF")} strokeWidth={10} />
        <path d="M30,0 v30 M0,15 h60" stroke={K("#C8102E")} strokeWidth={6} />
      </g>;
    }
    case 'US': {
      const sh = h / 13;
      return <g>
        {Array.from({length: 13}, (_, i) => <rect key={i} y={i * sh} width={w} height={sh + 0.5} fill={K(i % 2 ? '#FFFFFF' : '#B22234')} />)}
        <rect width={w * 0.4} height={sh * 7} fill={K("#3C3B6E")} />
        {Array.from({length: 9}, (_, row) => Array.from({length: row % 2 ? 5 : 6}, (_, k) => { const cw = w * 0.4, ch = sh * 7; const x = ((row % 2 ? 2 : 1) + 2 * k) * cw / 12, y = (row + 1) * ch / 10; return <path key={row + '_' + k} d={star(x, y, ch * 0.045)} fill={K("#FFFFFF")} />; }))}
      </g>;
    }
    case 'BT': {
      // diagonal: yellow upper-left (hoist), orange lower-right, white dragon along the diagonal
      const s = Math.min(w / 3, h / 2);
      return <g>
        <path d={`M0,0 H${w} L0,${h} Z`} fill={K("#FFD520")} />
        <path d={`M${w},0 V${h} H0 Z`} fill={K("#FF4E12")} />
        <g transform={`translate(${w / 2 + 0.12 * s},${h / 2 + 0.2 * s}) rotate(${(-Math.atan2(h, w) * 180) / Math.PI})`}>
          <path d={`M${-1.3 * s},${0.05 * s} C${-1.0 * s},${-0.3 * s} ${-0.7 * s},${0.3 * s} ${-0.35 * s},${0} S${0.3 * s},${-0.3 * s} ${0.7 * s},${0}`} fill="none" stroke={K("#F3EEE3")} strokeWidth={0.24 * s} strokeLinecap="round" />
          <path d={`M${-1.3 * s},${0.05 * s} C${-1.0 * s},${-0.3 * s} ${-0.7 * s},${0.3 * s} ${-0.35 * s},${0} S${0.3 * s},${-0.3 * s} ${0.7 * s},${0}`} fill="none" stroke={K("#FFFFFF")} strokeWidth={0.15 * s} strokeLinecap="round" />
          <path d={`M${0.62 * s},${-0.14 * s} Q${0.98 * s},${-0.22 * s} ${1.05 * s},${0} Q${0.98 * s},${0.2 * s} ${0.62 * s},${0.14 * s} Z`} fill={K("#FFFFFF")} />
          <path d={`M${0.75 * s},${-0.16 * s} l${0.18 * s},${-0.2 * s} M${0.8 * s},${-0.12 * s} l${0.3 * s},${-0.1 * s}`} stroke={K("#FFFFFF")} strokeWidth={0.05 * s} strokeLinecap="round" />
          {[-1.0, -0.45, 0.15].map((x, i) => <path key={i} d={`M${x * s},${0.08 * s} l${0.05 * s},${0.24 * s} l${0.08 * s},${-0.02 * s}`} stroke={K("#FFFFFF")} strokeWidth={0.055 * s} fill="none" strokeLinecap="round" strokeLinejoin="round" />)}
        </g>
      </g>;
    }

    case 'MY': {
      const sh = h / 14;
      return <g>
        {Array.from({length: 14}, (_, i) => <rect key={i} y={i * sh} width={w} height={sh + 0.5} fill={K(i % 2 ? '#FFFFFF' : '#CC0001')} />)}
        <rect width={w * 0.5} height={sh * 8} fill={K("#010066")} />
        <circle cx={w * 0.17} cy={sh * 4} r={sh * 2.35} fill={K("#FFCC00")} /><circle cx={w * 0.2} cy={sh * 4} r={sh * 1.95} fill={K("#010066")} />
        <path d={star(w * 0.285, sh * 4, sh * 2.0)} fill={K("#FFCC00")} />
      </g>;
    }
    case 'CN': return <g><rect width={w} height={h} fill={K("#EE1C25")} /><path d={star(w * 0.17, h * 0.27, h * 0.2)} fill={K("#FFFF00")} />
      {[[0.33, 0.1], [0.4, 0.2], [0.4, 0.35], [0.33, 0.45]].map(([x, y], i) => <path key={i} d={star(w * x, h * y, h * 0.062)} fill={K("#FFFF00")} />)}</g>;
    case 'AU': return <g>
      <rect width={w} height={h} fill={K("#012169")} />
      <g transform={`scale(${w / 120},${h / 60})`}>
        <g transform="scale(1,1)"><rect width={60} height={30} fill={K("#012169")} /><path d="M0,0 L60,30 M60,0 L0,30" stroke={K("#FFFFFF")} strokeWidth={6} /><path d="M0,0 L60,30 M60,0 L0,30" stroke={K("#C8102E")} strokeWidth={3} /><path d="M30,0 v30 M0,15 h60" stroke={K("#FFFFFF")} strokeWidth={10} /><path d="M30,0 v30 M0,15 h60" stroke={K("#C8102E")} strokeWidth={6} /></g>
        <path d={star(30, 45, 7.5)} fill={K("#fff")} />
        {[[90, 12, 3.6], [100, 28, 3.6], [80, 30, 3.6], [90, 50, 3.6], [96, 38, 2.4]].map(([x, y, r], i) => <path key={i} d={star(x, y, r)} fill={K("#fff")} />)}
      </g></g>;
    case 'SG': return <g><rect width={w} height={h / 2 + 0.5} fill={K("#EF3340")} /><rect y={h / 2} width={w} height={h / 2} fill={K("#FFFFFF")} />
      <circle cx={w * 0.2} cy={h * 0.25} r={h * 0.17} fill={K("#fff")} /><circle cx={w * 0.245} cy={h * 0.25} r={h * 0.15} fill={K("#EF3340")} />
      {[0, 1, 2, 3, 4].map((i) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5; return <path key={i} d={star(w * 0.33 + Math.cos(a) * h * 0.1, h * 0.25 + Math.sin(a) * h * 0.1, h * 0.042)} fill={K("#fff")} />; })}</g>;
    case 'PH': return <g><rect width={w} height={h / 2 + 0.5} fill={K("#0038A8")} /><rect y={h / 2} width={w} height={h / 2} fill={K("#CE1126")} />
      <path d={`M0,0 L${w * 0.5},${h / 2} L0,${h} Z`} fill={K("#fff")} /><circle cx={w * 0.14} cy={h / 2} r={h * 0.09} fill={K("#FCD116")} />
      {Array.from({length: 8}, (_, i) => { const a = (i * Math.PI) / 4; return <line key={i} x1={w * 0.14 + Math.cos(a) * h * 0.11} y1={h / 2 + Math.sin(a) * h * 0.11} x2={w * 0.14 + Math.cos(a) * h * 0.2} y2={h / 2 + Math.sin(a) * h * 0.2} stroke={K("#FCD116")} strokeWidth={h * 0.035} />; })}</g>;
    case 'VN': return <g><rect width={w} height={h} fill={K("#DA251D")} /><path d={star(w / 2, h / 2, h * 0.3)} fill={K("#FFFF00")} /></g>;
    case 'BR': return <g><rect width={w} height={h} fill={K("#009C3B")} /><path d={`M${w / 2},${h * 0.1} L${w * 0.92},${h / 2} L${w / 2},${h * 0.9} L${w * 0.08},${h / 2} Z`} fill={K("#FFDF00")} /><circle cx={w / 2} cy={h / 2} r={h * 0.25} fill={K("#002776")} /><path d={`M${w * 0.28},${h * 0.5} Q${w / 2},${h * 0.4} ${w * 0.72},${h * 0.56}`} stroke={K("#fff")} strokeWidth={h * 0.05} fill="none" /></g>;
    case 'DE': return <g><rect width={w} height={h / 3 + .5} fill={K("#000")} /><rect y={h / 3} width={w} height={h / 3 + .5} fill={K("#DD0000")} /><rect y={(2 * h) / 3} width={w} height={h / 3} fill={K("#FFCE00")} /></g>;
    case 'FR': return <g><rect width={w / 3 + .5} height={h} fill={K("#0055A4")} /><rect x={w / 3} width={w / 3 + .5} height={h} fill={K("#FFF")} /><rect x={(2 * w) / 3} width={w / 3} height={h} fill={K("#EF4135")} /></g>;
    case 'IT': return <g><rect width={w / 3 + .5} height={h} fill={K("#009246")} /><rect x={w / 3} width={w / 3 + .5} height={h} fill={K("#FFF")} /><rect x={(2 * w) / 3} width={w / 3} height={h} fill={K("#CE2B37")} /></g>;
    case 'RU': return <g><rect width={w} height={h / 3 + .5} fill={K("#FFF")} /><rect y={h / 3} width={w} height={h / 3 + .5} fill={K("#0039A6")} /><rect y={(2 * h) / 3} width={w} height={h / 3} fill={K("#D52B1E")} /></g>;
    case 'NG': return <g><rect width={w / 3 + .5} height={h} fill={K("#008751")} /><rect x={w / 3} width={w / 3 + .5} height={h} fill={K("#FFF")} /><rect x={(2 * w) / 3} width={w / 3} height={h} fill={K("#008751")} /></g>;
    case 'NL': return <g><rect width={w} height={h / 3 + .5} fill={K("#AE1C28")} /><rect y={h / 3} width={w} height={h / 3 + .5} fill={K("#FFF")} /><rect y={(2 * h) / 3} width={w} height={h / 3} fill={K("#21468B")} /></g>;
    case 'SE': return <g><rect width={w} height={h} fill={K("#006AA7")} /><rect x={w * 5 / 16} width={w * 2 / 16} height={h} fill={K("#FECC02")} /><rect y={h * 4 / 10} width={w} height={h * 2 / 10} fill={K("#FECC02")} /></g>;
    case 'MX': {
      const cx = w / 2, cy = h / 2, r = h * 0.17;
      return <g><rect width={w / 3 + .5} height={h} fill={K("#006847")} /><rect x={w / 3} width={w / 3 + .5} height={h} fill={K("#FFF")} /><rect x={(2 * w) / 3} width={w / 3} height={h} fill={K("#CE1126")} />
        <path d={`M${cx - r * 0.9},${cy + r * 0.55} Q${cx},${cy + r * 1.15} ${cx + r * 0.9},${cy + r * 0.55}`} stroke={K("#3f8a3b")} strokeWidth={r * 0.18} fill="none" />
        <ellipse cx={cx} cy={cy} rx={r * 0.62} ry={r * 0.5} fill={K("#8a5a1e")} /><circle cx={cx + r * 0.42} cy={cy - r * 0.42} r={r * 0.24} fill={K("#8a5a1e")} /><path d={`M${cx - r * 0.55},${cy - r * 0.1} L${cx - r * 1.0},${cy - r * 0.55} L${cx - r * 0.35},${cy - r * 0.25} Z`} fill={K("#6b4416")} /><path d={`M${cx - r * 0.3},${cy + r * 0.45} q${r * 0.3},${r * 0.2} ${r * 0.6},0`} stroke={K("#c0392b")} strokeWidth={r * 0.1} fill="none" /></g>;
    }
    case 'CA': {
      const cx = w / 2, cy = h / 2, s = h * 0.42;
      const leaf = 'M0,-1 L0.12,-0.72 L0.3,-0.8 L0.24,-0.4 L0.52,-0.6 L0.62,-0.42 L0.9,-0.48 L0.78,-0.2 L0.92,-0.12 L0.5,0.22 L0.56,0.38 L0.06,0.32 L0.06,0.8 L-0.06,0.8 L-0.06,0.32 L-0.56,0.38 L-0.5,0.22 L-0.92,-0.12 L-0.78,-0.2 L-0.9,-0.48 L-0.62,-0.42 L-0.52,-0.6 L-0.24,-0.4 L-0.3,-0.8 L-0.12,-0.72 Z';
      return <g><rect width={w} height={h} fill={K("#fff")} /><rect width={w / 4} height={h} fill={K("#D52B1E")} /><rect x={(3 * w) / 4} width={w / 4} height={h} fill={K("#D52B1E")} /><path d={leaf} transform={`translate(${cx},${cy}) scale(${s})`} fill={K("#D52B1E")} /></g>;
    }
    case 'FI': return <g><rect width={w} height={h} fill={K("#fff")} /><rect x={w * 0.28} width={w * 0.18} height={h} fill={K("#002F6C")} /><rect y={h * 0.36} width={w} height={h * 0.28} fill={K("#002F6C")} /></g>;
    case 'ES': return <g><rect width={w} height={h} fill={K("#AA151B")} /><rect y={h / 4} width={w} height={h / 2} fill={K("#F1BF00")} /><rect x={w * 0.24} y={h * 0.36} width={w * 0.1} height={h * 0.28} rx={w * 0.02} fill={K("#AA151B")} opacity={0.85} /></g>;
    case 'AR': {
      const cx = w / 2, cy = h / 2, r = h * 0.1;
      return <g><rect width={w} height={h} fill={K("#74ACDF")} /><rect y={h / 3} width={w} height={h / 3 + .5} fill={K("#FFFFFF")} />
        {Array.from({length: 16}, (_, i) => { const a = (i * Math.PI) / 8; const L = i % 2 ? 1.75 : 2.05; return <path key={i} d={`M${cx + Math.cos(a - 0.12) * r * 0.9},${cy + Math.sin(a - 0.12) * r * 0.9} L${cx + Math.cos(a) * r * L},${cy + Math.sin(a) * r * L} L${cx + Math.cos(a + 0.12) * r * 0.9},${cy + Math.sin(a + 0.12) * r * 0.9} Z`} fill={K("#F6B40E")} stroke={K("#85340A")} strokeWidth={r * 0.05} />; })}
        <circle cx={cx} cy={cy} r={r} fill={K("#F6B40E")} stroke={K("#85340A")} strokeWidth={r * 0.08} /></g>;
    }
    case 'UY': {
      const sh = h / 9, cw = sh * 5, cx = cw / 2, cy = cw / 2, r = sh * 0.9;
      return <g><rect width={w} height={h} fill={K("#FFFFFF")} />{[1, 3, 5, 7].map((i) => <rect key={i} y={i * sh} width={w} height={sh + .3} fill={K("#0038A8")} />)}
        <rect width={cw} height={cw} fill={K("#FFFFFF")} />
        {Array.from({length: 16}, (_, i) => { const a = (i * Math.PI) / 8; return <path key={i} d={`M${cx + Math.cos(a - 0.13) * r * 0.9},${cy + Math.sin(a - 0.13) * r * 0.9} L${cx + Math.cos(a) * r * 1.9},${cy + Math.sin(a) * r * 1.9} L${cx + Math.cos(a + 0.13) * r * 0.9},${cy + Math.sin(a + 0.13) * r * 0.9} Z`} fill={K("#FCD116")} stroke={K("#7B3F00")} strokeWidth={r * 0.05} />; })}
        <circle cx={cx} cy={cy} r={r} fill={K("#FCD116")} stroke={K("#7B3F00")} strokeWidth={r * 0.07} /></g>;
    }
    case 'AD': return <g><rect width={w / 3} height={h} fill={K("#10069F")} /><rect x={w / 3} width={w / 3} height={h} fill={K("#FEDD00")} /><rect x={(2 * w) / 3} width={w / 3} height={h} fill={K("#D50032")} /><path d={`M${w / 2 - h * 0.13},${h * 0.36} h${h * 0.26} v${h * 0.2} q0,${h * 0.14} -${h * 0.13},${h * 0.18} q-${h * 0.13},-${h * 0.04} -${h * 0.13},-${h * 0.18} Z`} fill={K("#C7A24B")} stroke={K("#7a5a1a")} strokeWidth={h * 0.015} /><rect x={w / 2 - h * 0.07} y={h * 0.4} width={h * 0.06} height={h * 0.12} fill={K("#D50032")} /><rect x={w / 2 + h * 0.01} y={h * 0.4} width={h * 0.06} height={h * 0.12} fill={K("#FEDD00")} /></g>;
    case 'MA': { const cx = w / 2, cy = h / 2, r = h * 0.22; const p = Array.from({length: 5}, (_, i) => { const a = -Math.PI / 2 + i * (4 * Math.PI / 5); return `${cx + r * Math.cos(a)},${cy + r * Math.sin(a)}`; }).join(' '); return <g><rect width={w} height={h} fill={K("#C1272D")} /><polygon points={p} fill="none" stroke={K("#006233")} strokeWidth={h * 0.045} strokeLinejoin="miter" /></g>; }
    case 'CL': return <g><rect width={w} height={h} fill={K("#FFFFFF")} /><rect y={h / 2} width={w} height={h / 2} fill={K("#D52B1E")} /><rect width={h / 2} height={h / 2 + .3} fill={K("#0039A6")} /><path d={star(h / 4, h / 4, h * 0.13)} fill={K("#FFFFFF")} /></g>;
    case 'CO': return <g><rect width={w} height={h / 2 + .5} fill={K("#FCD116")} /><rect y={h / 2} width={w} height={h / 4 + .5} fill={K("#003893")} /><rect y={(3 * h) / 4} width={w} height={h / 4} fill={K("#CE1126")} /></g>;
    case 'PE': return <g><rect width={w} height={h} fill={K("#D91023")} /><rect x={w / 3} width={w / 3} height={h} fill={K("#FFFFFF")} /></g>;
    case 'TH': return <g><rect width={w} height={h} fill={K("#A51931")} /><rect y={h / 6} width={w} height={(h * 4) / 6} fill={K("#F4F5F8")} /><rect y={h / 3} width={w} height={h / 3} fill={K("#2D2A4A")} /></g>;
    case 'VE': {
      const cx = w / 2, cy = h * 0.62, R = h * 0.3;
      return <g><rect width={w} height={h / 3 + .5} fill={K("#FFCC00")} /><rect y={h / 3} width={w} height={h / 3 + .5} fill={K("#00247D")} /><rect y={(2 * h) / 3} width={w} height={h / 3} fill={K("#CF142B")} />
        {Array.from({length: 8}, (_, i) => { const a = Math.PI * (1.12 + (i * 0.76) / 7); return <path key={i} d={star(cx + Math.cos(a) * R, cy + Math.sin(a) * R * 0.95, h * 0.045)} fill={K("#FFFFFF")} />; })}</g>;
    }
    case 'EC': {
      const cx = w / 2, cy = h * 0.5, r = h * 0.16;
      return <g><rect width={w} height={h / 2 + .5} fill={K("#FFDD00")} /><rect y={h / 2} width={w} height={h / 4 + .5} fill={K("#034EA2")} /><rect y={(3 * h) / 4} width={w} height={h / 4} fill={K("#ED1C24")} />
        <ellipse cx={cx} cy={cy} rx={r * 0.62} ry={r * 0.78} fill={K("#7fc4ff")} stroke={K("#8a5a1e")} strokeWidth={r * 0.12} />
        <path d={`M${cx - r * 0.9},${cy - r * 0.95} Q${cx},${cy - r * 1.35} ${cx + r * 0.9},${cy - r * 0.95} Q${cx},${cy - r * 1.05} ${cx - r * 0.9},${cy - r * 0.95} Z`} fill={K("#5a3a1e")} />
        <path d={`M${cx - r * 0.35},${cy + r * 0.3} L${cx},${cy - r * 0.3} L${cx + r * 0.35},${cy + r * 0.3} Z`} fill={K("#3f7d4f")} /></g>;
    }
    case 'BO': return <g><rect width={w} height={h / 3 + .5} fill={K("#D52B1E")} /><rect y={h / 3} width={w} height={h / 3 + .5} fill={K("#F9E300")} /><rect y={(2 * h) / 3} width={w} height={h / 3} fill={K("#007934")} /></g>;
    case 'CU': {
      const sh = h / 5;
      return <g>{Array.from({length: 5}, (_, i) => <rect key={i} y={i * sh} width={w} height={sh + .5} fill={K(i % 2 ? '#FFFFFF' : '#002A8F')} />)}
        <path d={`M0,0 L${h * 0.866},${h / 2} L0,${h} Z`} fill={K("#CF142B")} /><path d={star(h * 0.29, h / 2, h * 0.14)} fill={K("#FFFFFF")} /></g>;
    }
    case 'DO': {
      const cw = w * 0.1, ch2 = h * 0.14;
      return <g><rect width={w} height={h} fill={K("#FFFFFF")} />
        <rect width={(w - cw) / 2} height={(h - ch2) / 2} fill={K("#002D62")} /><rect x={(w + cw) / 2} width={(w - cw) / 2} height={(h - ch2) / 2} fill={K("#CE1126")} />
        <rect y={(h + ch2) / 2} width={(w - cw) / 2} height={(h - ch2) / 2} fill={K("#CE1126")} /><rect x={(w + cw) / 2} y={(h + ch2) / 2} width={(w - cw) / 2} height={(h - ch2) / 2} fill={K("#002D62")} />
        <circle cx={w / 2} cy={h / 2} r={h * 0.08} fill={K("#3f7d4f")} stroke={K("#CE1126")} strokeWidth={h * 0.015} /></g>;
    }
    case 'PA': return <g><rect width={w} height={h} fill={K("#FFFFFF")} /><rect x={w / 2} width={w / 2} height={h / 2 + .3} fill={K("#DA121A")} /><rect y={h / 2} width={w / 2} height={h / 2} fill={K("#072357")} />
      <path d={star(w / 4, h / 4, h * 0.12)} fill={K("#072357")} /><path d={star((3 * w) / 4, (3 * h) / 4, h * 0.12)} fill={K("#DA121A")} /></g>;
    case 'CR': return <g><rect width={w} height={h} fill={K("#002B7F")} /><rect y={h / 6} width={w} height={(h * 4) / 6} fill={K("#FFFFFF")} /><rect y={h / 3} width={w} height={h / 3} fill={K("#CE1126")} /></g>;
    case 'PY': return <g><rect width={w} height={h / 3 + .5} fill={K("#D52B1E")} /><rect y={h / 3} width={w} height={h / 3 + .5} fill={K("#FFFFFF")} /><rect y={(2 * h) / 3} width={w} height={h / 3} fill={K("#0038A8")} />
      <circle cx={w / 2} cy={h / 2} r={h * 0.12} fill="none" stroke={K("#3f7d4f")} strokeWidth={h * 0.025} /><path d={star(w / 2, h / 2, h * 0.06)} fill={K("#F9E300")} /></g>;
    case 'PT': {
      const cx = w * 0.4, cy = h / 2, r = h * 0.22;
      return <g><rect width={w * 0.4} height={h} fill={K("#006600")} /><rect x={w * 0.4} width={w * 0.6} height={h} fill={K("#FF0000")} />
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={K("#FFE000")} strokeWidth={r * 0.18} /><ellipse cx={cx} cy={cy} rx={r} ry={r * 0.35} fill="none" stroke={K("#FFE000")} strokeWidth={r * 0.1} />
        <path d={`M${cx - r * 0.45},${cy - r * 0.55} h${r * 0.9} v${r * 0.6} q0,${r * 0.5} ${-r * 0.45},${r * 0.55} q${-r * 0.45},${-r * 0.05} ${-r * 0.45},${-r * 0.55} Z`} fill={K("#FFFFFF")} stroke={K("#FF0000")} strokeWidth={r * 0.12} />
        {[[-0.18, -0.25], [0.18, -0.25], [0, 0], [-0.18, 0.25], [0.18, 0.25]].map(([x, y], i) => <rect key={i} x={cx + x * r - r * 0.06} y={cy + y * r - r * 0.08} width={r * 0.12} height={r * 0.16} fill={K("#003399")} />)}</g>;
    }
    case 'DK': return <g><rect width={w} height={h} fill={K("#C8102E")} /><rect x={w * 0.32} width={h * 0.14} height={h} fill={K("#FFFFFF")} /><rect y={h * 0.43} width={w} height={h * 0.14} fill={K("#FFFFFF")} /></g>;
    case 'NO': return <g><rect width={w} height={h} fill={K("#BA0C2F")} /><rect x={w * 0.27} width={h * 0.25} height={h} fill={K("#FFFFFF")} /><rect y={h * 0.375} width={w} height={h * 0.25} fill={K("#FFFFFF")} /><rect x={w * 0.3125} width={h * 0.125} height={h} fill={K("#00205B")} /><rect y={h * 0.4375} width={w} height={h * 0.125} fill={K("#00205B")} /></g>;
    case 'PL': return <g><rect width={w} height={h / 2 + 0.5} fill={K("#FFFFFF")} /><rect y={h / 2} width={w} height={h / 2} fill={K("#DC143C")} /></g>;
    case 'AT': return <g><rect width={w} height={h / 3 + 0.5} fill={K("#ED2939")} /><rect y={h / 3} width={w} height={h / 3 + 0.5} fill={K("#FFFFFF")} /><rect y={(2 * h) / 3} width={w} height={h / 3} fill={K("#ED2939")} /></g>;
    case 'GR': return <g>{Array.from({length: 9}, (_, i) => <rect key={i} y={(i * h) / 9} width={w} height={h / 9 + 0.5} fill={K(i % 2 ? "#FFFFFF" : "#0D5EAF")} />)}<rect width={(5 * h) / 9} height={(5 * h) / 9} fill={K("#0D5EAF")} /><rect x={(2 * h) / 9} width={h / 9} height={(5 * h) / 9} fill={K("#FFFFFF")} /><rect y={(2 * h) / 9} width={(5 * h) / 9} height={h / 9} fill={K("#FFFFFF")} /></g>;
    case 'SCO': return <g><rect width={w} height={h} fill={K("#005EB8")} /><path d={`M0,0 L${w},${h} M${w},0 L0,${h}`} stroke={K("#FFFFFF")} strokeWidth={h * 0.2} /></g>;
    case 'NZ': return <g><g transform={`scale(0.5)`}><Flag c="UK" w={w} h={h} /></g><rect x={w / 2} width={w / 2} height={h} fill={K("#012169")} /><rect y={h / 2} width={w / 2} height={h / 2} fill={K("#012169")} />{[[0.75, 0.3], [0.67, 0.5], [0.83, 0.45], [0.75, 0.8]].map(([x, y], i) => <path key={i} d={star(w * x, h * y, h * 0.07)} fill={K("#C8102E")} stroke={K("#FFFFFF")} strokeWidth={h * 0.015} />)}</g>;
    case 'IE': return <g><rect width={w / 3 + .5} height={h} fill={K("#169B62")} /><rect x={w / 3} width={w / 3 + .5} height={h} fill={K("#FFFFFF")} /><rect x={(2 * w) / 3} width={w / 3} height={h} fill={K("#FF883E")} /></g>;
    case 'HU': return <g><rect width={w} height={h / 3 + .5} fill={K("#CE2939")} /><rect y={h / 3} width={w} height={h / 3 + .5} fill={K("#FFFFFF")} /><rect y={(2 * h) / 3} width={w} height={h / 3} fill={K("#477050")} /></g>;
    case 'BG': return <g><rect width={w} height={h / 3 + .5} fill={K("#FFFFFF")} /><rect y={h / 3} width={w} height={h / 3 + .5} fill={K("#00966E")} /><rect y={(2 * h) / 3} width={w} height={h / 3} fill={K("#D62612")} /></g>;
    case 'LT': return <g><rect width={w} height={h / 3 + .5} fill={K("#FDB913")} /><rect y={h / 3} width={w} height={h / 3 + .5} fill={K("#006A44")} /><rect y={(2 * h) / 3} width={w} height={h / 3} fill={K("#C1272D")} /></g>;
    case 'BD': return <g><rect width={w} height={h} fill={K("#006A4E")} /><circle cx={w * 0.45} cy={h / 2} r={w * 0.2} fill={K("#F42A41")} /></g>;
    case 'PK': { const cx = w * 0.625, cy = h / 2; return <g><rect width={w} height={h} fill={K("#01411C")} /><rect width={w / 4} height={h} fill={K("#FFFFFF")} />
      <circle cx={cx} cy={cy} r={h * 0.3} fill={K("#FFFFFF")} /><circle cx={cx + h * 0.08} cy={cy - h * 0.07} r={h * 0.27} fill={K("#01411C")} />
      <path d={star(cx + h * 0.12, cy - h * 0.1, h * 0.09)} fill={K("#FFFFFF")} transform={`rotate(-30 ${cx + h * 0.12} ${cy - h * 0.1})`} /></g>; }
    case 'ZA': {
      return <g><rect width={w} height={h / 2 + .5} fill={K("#E03C31")} /><rect y={h / 2} width={w} height={h / 2} fill={K("#001489")} />
        <path d={`M0,0 L${w * 0.4},${h / 2} L0,${h} M${w * 0.4},${h / 2} H${w}`} stroke={K("#FFFFFF")} strokeWidth={h / 3} fill="none" />
        <path d={`M0,0 L${w * 0.4},${h / 2} L0,${h} M${w * 0.4},${h / 2} H${w}`} stroke={K("#007749")} strokeWidth={h / 5} fill="none" />
        <path d={`M0,${h * 0.14} L${w * 0.27},${h / 2} L0,${h * 0.86} Z`} fill={K("#FFB81C")} />
        <path d={`M0,${h * 0.22} L${w * 0.23},${h / 2} L0,${h * 0.78} Z`} fill={K("#000000")} />
      </g>;
    }
    case 'GREEN': return <rect width={w} height={h} fill="#1E9E4A" />;
    case 'RED': return <rect width={w} height={h} fill="#E3262F" />;
    case 'BLUE': return <rect width={w} height={h} fill="#1F5FD6" />;
    case 'WHITE': return <rect width={w} height={h} fill="#F7F7F2" />;
    default: return <rect width={w} height={h} fill={K("#888")} />;
  }
};
const RATIO: Record<string, number> = {IE: 2, HU: 2, BG: 1.67, LT: 1.67, BD: 1.67, PK: 1.5, ZA: 1.5, GREEN: 1.5, DK: 1.32, NO: 1.375, PL: 1.6, AT: 1.5, GR: 1.5, SCO: 1.67, NZ: 2, RED: 1.5, BLUE: 1.5, WHITE: 1.5, AD: 1.43, MA: 1.5, VE: 1.5, EC: 1.7, BO: 1.5, CU: 1.8, DO: 1.6, PA: 1.5, CR: 1.67, PY: 1.7, PT: 1.5, AR: 1.6, UY: 1.5, CL: 1.5, CO: 1.5, PE: 1.5, MX: 1.75, CA: 2, FI: 1.64, ES: 1.5, FR: 1.5, IT: 1.5, SE: 1.6, CH: 1, KR: 1.5, SA: 1.5, IN: 1.5, ID: 1.5, JP: 1.5, UK: 2, US: 1.9, BT: 1.5, MY: 1.75, CN: 1.5, AU: 1.6, NL: 1.5, SG: 1.5, PH: 2, VN: 1.5, BR: 1.4, DE: 1.6, TH: 1.5, NG: 1.5};

// ---------------------------------------------------------------- eyes
export const Eyes: React.FC<{r: number; e: Expr; look: number; lookY?: number; blink: number; t: number; side?: number; wide?: boolean}> = ({r, e, look, lookY = 0, blink, t, wide}) => {
  const sw = r * 0.055;
  const xs = wide ? [-0.53 * r, 0.47 * r] : [-0.3 * r, 0.24 * r], cy = wide ? -0.04 * r : -0.12 * r, rx = (wide ? 0.165 : 0.19) * r, ry = (wide ? 0.2 : 0.235) * r;
  const lx = look * 0.07 * r, ly = lookY * 0.06 * r;
  const closed = blink > 0.5 && !['happy', 'laugh', 'proud', 'dead', 'calm'].includes(e);
  if (e === 'dead') return <g>{xs.map((x, i) => <g key={i} stroke={INK} strokeWidth={sw * 1.2} strokeLinecap="round"><line x1={x - rx * 0.6} y1={cy - ry * 0.5} x2={x + rx * 0.6} y2={cy + ry * 0.5} /><line x1={x + rx * 0.6} y1={cy - ry * 0.5} x2={x - rx * 0.6} y2={cy + ry * 0.5} /></g>)}</g>;
  if (e === 'happy' || e === 'laugh' || e === 'proud' || (e === 'calm' && true)) {
    const up = e === 'calm' ? -1 : 1;
    return <g>{xs.map((x, i) => <path key={i} d={`M${x - rx},${cy + ry * 0.2 * up} Q${x},${cy - ry * 1.1 * up} ${x + rx},${cy + ry * 0.2 * up}`} fill="none" stroke={INK} strokeWidth={sw * 1.5} strokeLinecap="round" />)}
      {(e === 'laugh' || e === 'happy') && xs.map((x, i) => <ellipse key={'b' + i} cx={x + (i ? 0.08 : -0.08) * r} cy={cy + ry * 1.25} rx={rx * 0.6} ry={ry * 0.28} fill="#ff6b8b" opacity={0.45} />)}
    </g>;
  }
  if (closed) return <g>{xs.map((x, i) => <path key={i} d={`M${x - rx},${cy} Q${x},${cy + ry * 0.4} ${x + rx},${cy}`} fill="none" stroke={INK} strokeWidth={sw * 1.4} strokeLinecap="round" />)}</g>;
  const big = e === 'shock' ? 1.22 : e === 'scared' ? 1.08 : 1;
  const pr = (e === 'shock' ? 0.28 : e === 'scared' ? 0.3 : 0.42) * rx;
  const tremble = e === 'scared' ? Math.sin(t * 2.7) * 0.02 * r : 0;
  const red = e === 'furious';
  return <g>
    {xs.map((x, i) => {
      const d = i === 0 ? 1 : -1;
      const ex = x + tremble, erx = rx * big, ery = ry * big;
      const clipId = `ec${Math.round(r)}${i}${e}`;
      let lid: string | null = null;
      if (e === 'sad' || e === 'cry') lid = `M${ex - erx * 1.3},${cy - ery * (d > 0 ? 0.2 : 1.2)} L${ex + erx * 1.3},${cy - ery * (d > 0 ? 1.2 : 0.2)} L${ex + erx * 1.3},${cy - ery * 2} L${ex - erx * 1.3},${cy - ery * 2} Z`;
      if (e === 'angry' || e === 'furious') lid = `M${ex - erx * 1.3},${cy - ery * (d > 0 ? 1.1 : 0.05)} L${ex + erx * 1.3},${cy - ery * (d > 0 ? 0.05 : 1.1)} L${ex + erx * 1.3},${cy - ery * 2} L${ex - erx * 1.3},${cy - ery * 2} Z`;
      if (e === 'smug') lid = `M${ex - erx * 1.3},${cy - ery * 0.05} L${ex + erx * 1.3},${cy - ery * 0.15} L${ex + erx * 1.3},${cy - ery * 2} L${ex - erx * 1.3},${cy - ery * 2} Z`;
      return <g key={i}>
        <clipPath id={clipId}><ellipse cx={ex} cy={cy} rx={erx} ry={ery} /></clipPath>
        <ellipse cx={ex} cy={cy} rx={erx} ry={ery} fill={red ? '#ffd5d5' : '#FFFFFF'} />
        <g clipPath={`url(#${clipId})`}>
          <circle cx={ex + lx} cy={cy + ly + (e === 'sad' || e === 'cry' ? ery * 0.25 : 0)} r={pr} fill={red ? '#c0001a' : INK} />
          <circle cx={ex + lx - pr * 0.35} cy={cy + ly - pr * 0.4 + (e === 'sad' || e === 'cry' ? ery * 0.25 : 0)} r={pr * 0.32} fill="#fff" />
          {lid && <path d={lid} fill={INK} opacity={0.92} />}
          {(e === 'cry') && <ellipse cx={ex} cy={cy + ery * 0.85} rx={erx} ry={ery * 0.35} fill="#7fd3ff" opacity={0.7} />}
        </g>
        <ellipse cx={ex} cy={cy} rx={erx} ry={ery} fill="none" stroke={INK} strokeWidth={sw} />
      </g>;
    })}
    {e === 'cry' && xs.map((x, i) => {
      const ph = (t * 0.06 + i * 0.5) % 1;
      return <g key={'t' + i}>
        <path d={`M${x - rx * 0.2},${cy + ry * 0.9} q${-rx * 0.15},${r * 0.35} ${rx * 0.1},${r * 0.62}`} stroke="#7fd3ff" strokeWidth={r * 0.07} fill="none" strokeLinecap="round" opacity={0.85} />
        <ellipse cx={x - rx * 0.1} cy={cy + ry + ph * r * 0.7} rx={r * 0.04} ry={r * 0.055} fill="#7fd3ff" opacity={1 - ph} />
      </g>;
    })}
    {e === 'scared' && <path d={`M${0.55 * r},${-0.6 * r} q${0.08 * r},${0.15 * r} 0,${0.22 * r} q${-0.08 * r},${-0.07 * r} 0,${-0.22 * r}`} fill="#9be1ff" stroke={INK} strokeWidth={sw * 0.5} />}
  </g>;
};

// ---------------------------------------------------------------- accessories
const Acc: React.FC<{a: string; r: number; t: number}> = ({a, r, t}) => {
  const sw = r * 0.05;
  if (a === 'veil') return <g>
    <path d={`M${-0.7 * r},${-0.62 * r} Q${-1.25 * r},${0.1 * r} ${-1.12 * r + Math.sin(t * 0.06) * 0.06 * r},${1.0 * r} L${-0.86 * r},${0.95 * r} Q${-0.95 * r},${0.1 * r} ${-0.5 * r},${-0.7 * r} Z`} fill="#ffffff" opacity={0.78} stroke="#d9d4e8" strokeWidth={sw * 0.6} />
    <path d={`M${0.7 * r},${-0.62 * r} Q${1.25 * r},${0.1 * r} ${1.12 * r - Math.sin(t * 0.06 + 1) * 0.06 * r},${1.0 * r} L${0.86 * r},${0.95 * r} Q${0.95 * r},${0.1 * r} ${0.5 * r},${-0.7 * r} Z`} fill="#ffffff" opacity={0.78} stroke="#d9d4e8" strokeWidth={sw * 0.6} />
    <path d={`M${-0.72 * r},${-0.66 * r} Q0,${-1.12 * r} ${0.72 * r},${-0.66 * r}`} stroke="#3f8a3b" strokeWidth={sw * 1.2} fill="none" />
    {Array.from({length: 7}, (_, i) => { const u = i / 6; const x = (-0.66 + 1.32 * u) * r; const y = (-0.66 - Math.sin(u * Math.PI) * 0.4) * r; const c = ['#e63946', '#ffd166', '#ff8fab', '#ffffff', '#f4a261', '#c77dff', '#e63946'][i]; return <g key={i}>{[0, 1, 2, 3, 4].map((j) => <circle key={j} cx={x + Math.cos(j * 1.26) * 0.07 * r} cy={y + Math.sin(j * 1.26) * 0.07 * r} r={0.06 * r} fill={c} stroke={INK} strokeWidth={sw * 0.35} />)}<circle cx={x} cy={y} r={0.035 * r} fill="#ffd166" /></g>; })}
  </g>;
  if (a === 'bowtie') return <g transform={`translate(0,${0.86 * r}) rotate(${Math.sin(t * 0.08) * 6})`}>
    <path d={`M0,0 L${-0.3 * r},${-0.16 * r} L${-0.3 * r},${0.16 * r} Z M0,0 L${0.3 * r},${-0.16 * r} L${0.3 * r},${0.16 * r} Z`} fill="#1b1430" stroke={INK} strokeWidth={sw * 0.6} strokeLinejoin="round" />
    <circle r={0.07 * r} fill="#3a2f5a" stroke={INK} strokeWidth={sw * 0.5} />
  </g>;
  if (a === 'bowred') return <g transform={`translate(0,${0.86 * r}) rotate(${Math.sin(t * 0.08) * 6})`}>
    <path d={`M0,0 L${-0.3 * r},${-0.16 * r} L${-0.3 * r},${0.16 * r} Z M0,0 L${0.3 * r},${-0.16 * r} L${0.3 * r},${0.16 * r} Z`} fill="#c1121f" stroke={INK} strokeWidth={sw * 0.6} strokeLinejoin="round" />
    <circle r={0.07 * r} fill="#8e0d18" stroke={INK} strokeWidth={sw * 0.5} />
  </g>;
  if (a === 'chullo') return <g transform={`translate(0,${-0.72 * r}) rotate(${-4 + Math.sin(t * 0.05) * 3})`}>
    <path d={`M${-0.66 * r},${0.12 * r} Q${-0.62 * r},${-0.5 * r} 0,${-0.56 * r} Q${0.62 * r},${-0.5 * r} ${0.66 * r},${0.12 * r} Z`} fill="#c1121f" stroke={INK} strokeWidth={sw} />
    {[-0.3, 0, 0.3].map((y, i) => <path key={i} d={`M${-0.6 * r},${(y * 0.6 - 0.12) * r} L${0.6 * r},${(y * 0.6 - 0.12) * r}`} stroke={['#ffd166', '#2a9d8f', '#ffffff'][i]} strokeWidth={sw * 1.4} strokeDasharray={`${0.08 * r} ${0.05 * r}`} />)}
    {[-1, 1].map((d) => <g key={d}><path d={`M${d * 0.6 * r},${0.08 * r} L${d * 0.66 * r},${0.6 * r}`} stroke="#c1121f" strokeWidth={0.12 * r} strokeLinecap="round" /><circle cx={d * 0.68 * r} cy={0.72 * r + Math.sin(t * 0.1 + d) * 0.03 * r} r={0.08 * r} fill="#ffd166" stroke={INK} strokeWidth={sw * 0.5} /></g>)}
    <circle cy={-0.6 * r} r={0.1 * r} fill="#ffd166" stroke={INK} strokeWidth={sw * 0.6} />
  </g>;
  if (a === 'panama') return <g transform={`translate(0,${-0.76 * r}) rotate(${-7 + Math.sin(t * 0.04) * 2})`}>
    <ellipse cx={0} cy={0.06 * r} rx={0.92 * r} ry={0.16 * r} fill="#f3e6c4" stroke={INK} strokeWidth={sw} />
    <path d={`M${-0.46 * r},${0.04 * r} Q${-0.46 * r},${-0.44 * r} 0,${-0.46 * r} Q${0.46 * r},${-0.44 * r} ${0.46 * r},${0.04 * r} Z`} fill="#f7ecd0" stroke={INK} strokeWidth={sw} />
    <path d={`M${-0.46 * r},${-0.06 * r} Q0,${0.0 * r} ${0.46 * r},${-0.06 * r}`} stroke="#1b1430" strokeWidth={sw * 2.2} fill="none" />
  </g>;
  if (a === 'scarfar') return <g>
    <path d={`M${-0.78 * r},${0.5 * r} Q0,${0.82 * r} ${0.78 * r},${0.5 * r} L${0.74 * r},${0.68 * r} Q0,${1.0 * r} ${-0.74 * r},${0.68 * r} Z`} fill="#74ACDF" stroke={INK} strokeWidth={sw} />
    {[-0.5, -0.2, 0.1, 0.4].map((x) => <path key={x} d={`M${x * r},${0.6 * r} v${0.24 * r}`} stroke="#fff" strokeWidth={sw * 2.4} />)}
    <path d={`M${0.42 * r},${0.7 * r} q${0.12 * r},${0.32 * r} ${0.02 * r + Math.sin(t * 0.12) * 0.06 * r},${0.62 * r} l${0.2 * r},${-0.04 * r} q${-0.02 * r},${-0.32 * r} ${-0.06 * r},${-0.6 * r} Z`} fill="#74ACDF" stroke={INK} strokeWidth={sw} />
  </g>;
  if (a === 'carnation') return <g transform={`translate(${-0.55 * r},${-0.66 * r}) rotate(${-20 + Math.sin(t * 0.05) * 6})`}>
    {Array.from({length: 8}, (_, i) => { const an = (i * 2 * Math.PI) / 8; return <path key={i} d={`M0,0 L${Math.cos(an - 0.3) * 0.2 * r},${Math.sin(an - 0.3) * 0.2 * r} L${Math.cos(an) * 0.24 * r},${Math.sin(an) * 0.24 * r} L${Math.cos(an + 0.3) * 0.2 * r},${Math.sin(an + 0.3) * 0.2 * r} Z`} fill="#c1121f" stroke={INK} strokeWidth={sw * 0.5} />; })}
    <circle r={0.08 * r} fill="#e63946" />
  </g>;
  if (a === 'nightcap') return <g transform={`translate(${0.1 * r},${-0.78 * r}) rotate(${14 + Math.sin(t * 0.05) * 4})`}>
    <path d={`M${-0.62 * r},${0.02 * r} Q${-0.5 * r},${-0.6 * r} ${0.2 * r},${-0.62 * r} Q${0.8 * r},${-0.5 * r} ${0.95 * r},${0.1 * r + Math.sin(t * 0.07) * 0.04 * r} L${0.55 * r},${0.02 * r} Z`} fill="#3a6ea5" stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
    {[0, 1, 2].map((i) => <path key={i} d={`M${-0.35 * r + i * 0.35 * r},${-0.02 * r} q${0.08 * r},${-0.3 * r} ${0.2 * r},${-0.52 * r + i * 0.1 * r}`} stroke="#fffdf6" strokeWidth={sw * 1.4} fill="none" opacity={0.85} />)}
    <rect x={-0.7 * r} y={-0.08 * r} width={1.4 * r} height={0.22 * r} rx={0.11 * r} fill="#fffdf6" stroke={INK} strokeWidth={sw} />
    <circle cx={0.98 * r} cy={0.14 * r + Math.sin(t * 0.07) * 0.04 * r} r={0.13 * r} fill="#ffd166" stroke={INK} strokeWidth={sw} />
  </g>;
  if (a === 'strawhat') return <g transform={`translate(${0.02 * r},${-0.78 * r}) rotate(${-6 + Math.sin(t * 0.04) * 3})`}>
    <ellipse cx={0} cy={0.04 * r} rx={1.0 * r} ry={0.2 * r} fill="#e9c46a" stroke={INK} strokeWidth={sw} />
    <path d={`M${-0.5 * r},${0.02 * r} Q${-0.48 * r},${-0.42 * r} 0,${-0.44 * r} Q${0.48 * r},${-0.42 * r} ${0.5 * r},${0.02 * r} Z`} fill="#f4d58d" stroke={INK} strokeWidth={sw} />
    <path d={`M${-0.5 * r},${-0.06 * r} Q0,${0.02 * r} ${0.5 * r},${-0.06 * r}`} stroke="#c1121f" strokeWidth={sw * 2.2} fill="none" />
  </g>;
  if (a === 'sombrero') return <g transform={`translate(${0.0 * r},${-0.8 * r}) rotate(${-5 + Math.sin(t * 0.06) * 4})`}>
    <ellipse cx={0} cy={0.06 * r} rx={1.25 * r} ry={0.26 * r} fill="#d4a24a" stroke={INK} strokeWidth={sw} />
    <ellipse cx={0} cy={0.02 * r} rx={1.0 * r} ry={0.16 * r} fill="none" stroke="#c1121f" strokeWidth={sw * 1.2} strokeDasharray={`${0.1 * r} ${0.08 * r}`} />
    <path d={`M${-0.42 * r},${0.02 * r} Q${-0.4 * r},${-0.62 * r} 0,${-0.64 * r} Q${0.4 * r},${-0.62 * r} ${0.42 * r},${0.02 * r} Z`} fill="#e9b949" stroke={INK} strokeWidth={sw} />
    <path d={`M${-0.42 * r},${-0.08 * r} Q0,${0.0 * r} ${0.42 * r},${-0.08 * r}`} stroke="#2a9d8f" strokeWidth={sw * 2} fill="none" />
  </g>;
  if (a === 'santahat') return <g transform={`translate(${0.1 * r},${-0.78 * r}) rotate(${12 + Math.sin(t * 0.07) * 3})`}>
    <path d={`M${-0.62 * r},${0.02 * r} Q${-0.5 * r},${-0.7 * r} ${0.15 * r},${-0.78 * r} Q${0.7 * r},${-0.7 * r} ${0.78 * r},${-0.18 * r + Math.sin(t * 0.09) * 0.03 * r} L${0.55 * r},${0.02 * r} Z`} fill="#d62828" stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
    <path d={`M${-0.3 * r},${-0.5 * r} Q${0.1 * r},${-0.66 * r} ${0.4 * r},${-0.55 * r}`} stroke="#ff6b6b" strokeWidth={sw * 1.2} fill="none" opacity={0.7} />
    <rect x={-0.7 * r} y={-0.08 * r} width={1.4 * r} height={0.24 * r} rx={0.12 * r} fill="#fffdf6" stroke={INK} strokeWidth={sw} />
    <circle cx={0.8 * r} cy={-0.16 * r + Math.sin(t * 0.09) * 0.03 * r} r={0.15 * r} fill="#fffdf6" stroke={INK} strokeWidth={sw} />
  </g>;
  if (a === 'crown') return <g transform={`translate(${-0.05 * r},${-0.84 * r}) rotate(-7)`}>
    <path d={`M${-0.5 * r},${0.1 * r} L${-0.5 * r},${-0.3 * r} L${-0.3 * r},${-0.12 * r} L${-0.12 * r},${-0.36 * r} L${0.05 * r},${-0.12 * r} L${0.25 * r},${-0.38 * r} L${0.36 * r},${-0.12 * r} L${0.5 * r},${-0.3 * r} L${0.5 * r},${0.1 * r} Z`} fill="#ffd166" stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
    <path d={`M${-0.5 * r},${-0.02 * r} H${0.5 * r}`} stroke="#e9b949" strokeWidth={sw} />
  </g>;
  if (a === 'poinsettia') return <g transform={`translate(${-0.45 * r},${-0.74 * r}) rotate(${Math.sin(t * 0.05) * 6})`}>
    {Array.from({length: 7}, (_, i) => { const an = (i * 2 * Math.PI) / 7; return <path key={i} d={`M0,0 Q${Math.cos(an - 0.35) * 0.22 * r},${Math.sin(an - 0.35) * 0.22 * r} ${Math.cos(an) * 0.34 * r},${Math.sin(an) * 0.34 * r} Q${Math.cos(an + 0.35) * 0.22 * r},${Math.sin(an + 0.35) * 0.22 * r} 0,0 Z`} fill="#d62828" stroke={INK} strokeWidth={sw * 0.6} />; })}
    {[0, 1, 2].map((i) => <circle key={i} cx={(i - 1) * 0.05 * r} cy={(i % 2) * 0.05 * r - 0.02 * r} r={0.04 * r} fill="#ffd166" stroke={INK} strokeWidth={sw * 0.4} />)}
  </g>;
  if (a === 'antlers') return <g>{[-1, 1].map((d) => <path key={d} d={`M${d * 0.32 * r},${-0.84 * r} q${d * 0.05 * r},${-0.3 * r} ${d * 0.24 * r},${-0.48 * r} M${d * 0.38 * r},${-1.06 * r} q${d * 0.14 * r},${-0.02 * r} ${d * 0.26 * r},${-0.14 * r} M${d * 0.42 * r},${-1.18 * r} q${-d * 0.06 * r},${-0.12 * r} ${-d * 0.02 * r},${-0.24 * r}`} stroke="#8a5a2b" strokeWidth={0.075 * r} fill="none" strokeLinecap="round" />)}
    <path d={`M${-0.5 * r},${-0.74 * r} Q0,${-1.0 * r} ${0.5 * r},${-0.74 * r}`} stroke="#5a3a1e" strokeWidth={0.06 * r} fill="none" /></g>;
  if (a === 'toque') return <g transform={`translate(${-0.02 * r},${-0.72 * r}) rotate(-5)`}>
    <path d={`M${-0.66 * r},${0.12 * r} Q${-0.62 * r},${-0.5 * r} 0,${-0.52 * r} Q${0.62 * r},${-0.5 * r} ${0.66 * r},${0.12 * r} Z`} fill="#d62828" stroke={INK} strokeWidth={sw} />
    {[-0.36, -0.12, 0.12, 0.36].map((x) => <line key={x} x1={x * r} y1={-0.36 * r} x2={x * r * 1.1} y2={0.06 * r} stroke="#a61e1e" strokeWidth={sw * 0.8} />)}
    <rect x={-0.7 * r} y={-0.02 * r} width={1.4 * r} height={0.2 * r} rx={0.08 * r} fill="#fff" stroke={INK} strokeWidth={sw} />
    <circle cy={-0.6 * r} r={0.16 * r} fill="#fff" stroke={INK} strokeWidth={sw} />
  </g>;
  if (a === 'shades') return <g transform={`translate(${-0.03 * r},${-0.12 * r})`}>
    <rect x={-0.56 * r} y={-0.16 * r} width={0.48 * r} height={0.3 * r} rx={0.1 * r} fill="#1b1430" /><rect x={0.04 * r} y={-0.16 * r} width={0.48 * r} height={0.3 * r} rx={0.1 * r} fill="#1b1430" />
    <path d={`M${-0.08 * r},${-0.06 * r} H${0.04 * r} M${-0.56 * r},${-0.08 * r} L${-0.86 * r},${-0.16 * r} M${0.52 * r},${-0.08 * r} L${0.86 * r},${-0.16 * r}`} stroke="#1b1430" strokeWidth={sw} />
    <path d={`M${-0.48 * r},${-0.1 * r} l${0.12 * r},0`} stroke="#fff" strokeWidth={sw * 0.7} opacity={0.6} />
  </g>;
  if (a === 'scarf') return <g>
    <path d={`M${-0.78 * r},${0.5 * r} Q0,${0.82 * r} ${0.78 * r},${0.5 * r} L${0.74 * r},${0.68 * r} Q0,${1.0 * r} ${-0.74 * r},${0.68 * r} Z`} fill="#2a7d4f" stroke={INK} strokeWidth={sw} />
    {[-0.5, -0.2, 0.1, 0.4].map((x) => <path key={x} d={`M${x * r},${0.62 * r} v${0.2 * r}`} stroke="#e9e3d0" strokeWidth={sw} />)}
    <path d={`M${0.42 * r},${0.7 * r} q${0.12 * r},${0.32 * r} ${0.02 * r + Math.sin(t * 0.12) * 0.06 * r},${0.62 * r} l${0.2 * r},${-0.04 * r} q${-0.02 * r},${-0.32 * r} ${-0.06 * r},${-0.6 * r} Z`} fill="#2a7d4f" stroke={INK} strokeWidth={sw} />
  </g>;
  if (a === 'beanie') return <g transform={`translate(${0.02 * r},${-0.72 * r}) rotate(4)`}>
    <path d={`M${-0.66 * r},${0.12 * r} Q${-0.62 * r},${-0.5 * r} 0,${-0.52 * r} Q${0.62 * r},${-0.5 * r} ${0.66 * r},${0.12 * r} Z`} fill="#c0392b" stroke={INK} strokeWidth={sw} />
    <path d={`M${-0.6 * r},${-0.18 * r} Q0,${-0.3 * r} ${0.6 * r},${-0.18 * r}`} stroke="#fff" strokeWidth={sw * 1.4} strokeDasharray={`${0.08 * r} ${0.06 * r}`} fill="none" />
    <rect x={-0.7 * r} y={-0.02 * r} width={1.4 * r} height={0.2 * r} rx={0.08 * r} fill="#8e2a1f" stroke={INK} strokeWidth={sw} />
    <circle cy={-0.58 * r} r={0.14 * r} fill="#f4efe1" stroke={INK} strokeWidth={sw} />
  </g>;
  if (a === 'earmuffs') return <g><path d={`M${-0.86 * r},${-0.1 * r} Q0,${-1.35 * r} ${0.86 * r},${-0.1 * r}`} stroke="#3b3b4f" strokeWidth={0.07 * r} fill="none" />{[-1, 1].map((d) => <circle key={d} cx={d * 0.88 * r} cy={-0.02 * r} r={0.2 * r} fill="#f4a6c1" stroke={INK} strokeWidth={sw} />)}</g>;
  if (a === 'chefhat') return <g transform={`translate(0,${-0.82 * r}) rotate(-6)`}>
    <rect x={-0.36 * r} y={-0.12 * r} width={0.72 * r} height={0.22 * r} fill="#fff" stroke={INK} strokeWidth={sw} />
    <path d={`M${-0.36 * r},${-0.1 * r} Q${-0.62 * r},${-0.42 * r} ${-0.3 * r},${-0.54 * r} Q${-0.1 * r},${-0.82 * r} ${0.12 * r},${-0.6 * r} Q${0.5 * r},${-0.7 * r} ${0.46 * r},${-0.36 * r} Q${0.6 * r},${-0.18 * r} ${0.36 * r},${-0.1 * r} Z`} fill="#fff" stroke={INK} strokeWidth={sw} />
  </g>;
  if (a === 'beret') return <g transform={`translate(${-0.08 * r},${-0.8 * r}) rotate(-12)`}><ellipse rx={0.58 * r} ry={0.2 * r} fill="#1d2747" stroke={INK} strokeWidth={sw} /><line x1={0} y1={-0.2 * r} x2={0.04 * r} y2={-0.32 * r} stroke={INK} strokeWidth={sw * 1.4} /></g>;
  if (a === 'snowcap') return <g opacity={0.97}><path d={`M${-0.62 * r},${-0.66 * r} Q${-0.5 * r},${-1.02 * r} ${-0.1 * r},${-1.0 * r} Q${0.2 * r},${-1.12 * r} ${0.44 * r},${-0.94 * r} Q${0.7 * r},${-0.86 * r} ${0.66 * r},${-0.62 * r} Q${0.4 * r},${-0.76 * r} ${0.1 * r},${-0.7 * r} Q${-0.3 * r},${-0.78 * r} ${-0.62 * r},${-0.66 * r} Z`} fill="#ffffff" stroke="#b8c7dc" strokeWidth={sw * 0.8} /></g>;
  if (a === 'nursecap') return <g transform={`translate(0,${-0.86 * r}) rotate(-5)`}>
    <path d={`M${-0.5 * r},${0.1 * r} L${-0.42 * r},${-0.3 * r} Q0,${-0.4 * r} ${0.42 * r},${-0.3 * r} L${0.5 * r},${0.1 * r} Q0,${0.02 * r} ${-0.5 * r},${0.1 * r} Z`} fill="#fff" stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
    <rect x={-0.06 * r} y={-0.3 * r} width={0.12 * r} height={0.3 * r} fill="#DA291C" /><rect x={-0.15 * r} y={-0.21 * r} width={0.3 * r} height={0.12 * r} fill="#DA291C" />
  </g>;
  if (a === 'bandage') return <g transform={`rotate(-18)`}>
    <rect x={-0.3 * r} y={-0.86 * r} width={0.6 * r} height={0.2 * r} rx={0.05 * r} fill="#f7f1e3" stroke={INK} strokeWidth={sw * 0.7} />
    <line x1={-0.18 * r} y1={-0.84 * r} x2={-0.18 * r} y2={-0.68 * r} stroke="#d8cfbd" strokeWidth={sw * 0.5} /><line x1={0.18 * r} y1={-0.84 * r} x2={0.18 * r} y2={-0.68 * r} stroke="#d8cfbd" strokeWidth={sw * 0.5} />
  </g>;
  if (a === 'helmet') return <g transform={`translate(0,${-0.66 * r}) rotate(-6)`}>
    <path d={`M${-0.7 * r},${0.12 * r} Q${-0.66 * r},${-0.5 * r} 0,${-0.52 * r} Q${0.66 * r},${-0.5 * r} ${0.7 * r},${0.12 * r} Z`} fill="#2b6cb0" stroke={INK} strokeWidth={sw} />
    <path d={`M${-0.4 * r},${-0.38 * r} Q0,${-0.5 * r} ${0.4 * r},${-0.38 * r}`} stroke="#fff" strokeWidth={sw} fill="none" opacity={0.7} />
  </g>;
  if (a === 'partyhat') return <g transform={`translate(${0.18 * r},${-0.86 * r}) rotate(14)`}>
    <defs><clipPath id={`ph${Math.round(r)}`}><path d={`M${-0.3 * r},0 L0,${-0.72 * r} L${0.3 * r},0 Z`} /></clipPath></defs>
    <path d={`M${-0.3 * r},0 L${0},${-0.72 * r} L${0.3 * r},0 Z`} fill="#e11d2e" />
    <g clipPath={`url(#ph${Math.round(r)})`}>{[0, 1, 2, 3].map((i) => <rect key={i} x={-0.4 * r} y={-0.72 * r + i * 0.2 * r} width={0.8 * r} height={0.08 * r} fill={i % 2 ? '#ffffff' : '#ff5a6e'} transform={`rotate(-20)`} />)}</g>
    <path d={`M${-0.3 * r},0 L0,${-0.72 * r} L${0.3 * r},0 Z`} fill="none" stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
    <circle cx={0} cy={-0.74 * r} r={0.09 * r} fill="#ffd400" stroke={INK} strokeWidth={sw * 0.8} />
  </g>;
  if (a === 'tophat') return <g transform={`translate(${-0.05 * r},${-0.86 * r}) rotate(-6)`}>
    <rect x={-0.42 * r} y={-0.06 * r} width={0.84 * r} height={0.12 * r} rx={0.05 * r} fill="#1d1d24" stroke={INK} strokeWidth={sw} />
    <rect x={-0.27 * r} y={-0.62 * r} width={0.54 * r} height={0.58 * r} rx={0.04 * r} fill="#23232c" stroke={INK} strokeWidth={sw} />
    <rect x={-0.27 * r} y={-0.17 * r} width={0.54 * r} height={0.09 * r} fill="#C8102E" />
  </g>;
  if (a === 'monocle') return <g><circle cx={0.24 * r} cy={-0.12 * r} r={0.26 * r} fill="none" stroke="#d4a017" strokeWidth={sw * 0.8} /><path d={`M${0.44 * r},${0.02 * r} q${0.12 * r},${0.3 * r} ${0.02 * r},${0.55 * r}`} stroke="#d4a017" strokeWidth={sw * 0.4} fill="none" /></g>;
  if (a === 'headband') return <g>
    <path d={`M${-0.97 * r},${-0.45 * r} Q0,${-0.7 * r} ${0.97 * r},${-0.45 * r}`} stroke="#fff" strokeWidth={0.13 * r} fill="none" />
    <path d={`M${-0.97 * r},${-0.45 * r} Q0,${-0.7 * r} ${0.97 * r},${-0.45 * r}`} stroke={INK} strokeWidth={0.17 * r} fill="none" opacity={0.25} strokeDasharray="0" />
    <circle cx={0} cy={-0.58 * r} r={0.07 * r} fill="#BC002D" />
    <path d={`M${-0.95 * r},${-0.45 * r} l${-0.25 * r},${0.12 * r + Math.sin(t * 0.3) * 0.05 * r} M${-0.95 * r},${-0.45 * r} l${-0.22 * r},${0.25 * r}`} stroke="#fff" strokeWidth={0.07 * r} strokeLinecap="round" />
  </g>;
  if (a === 'songkok') return <g transform={`translate(0,${-0.82 * r}) rotate(-4)`}>
    <path d={`M${-0.4 * r},${0.06 * r} L${-0.34 * r},${-0.34 * r} Q0,${-0.4 * r} ${0.34 * r},${-0.34 * r} L${0.4 * r},${0.06 * r} Z`} fill="#16161d" stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
    <rect x={-0.4 * r} y={-0.04 * r} width={0.8 * r} height={0.1 * r} rx={0.03 * r} fill="#d4a017" opacity={0.85} />
  </g>;
  if (a === 'tulip') return <g transform={`translate(${0.05 * r},${-0.96 * r}) rotate(8)`}>
    <path d={`M0,0 q${-0.2 * r},${-0.12 * r} ${-0.34 * r},${-0.34 * r} M0,0 q${0.2 * r},${-0.1 * r} ${0.32 * r},${-0.3 * r}`} stroke="#1f9d4a" strokeWidth={0.07 * r} fill="none" strokeLinecap="round" />
    <path d={`M${-0.15 * r},${-0.06 * r} L${-0.17 * r},${-0.36 * r} L${-0.07 * r},${-0.26 * r} L0,${-0.4 * r} L${0.07 * r},${-0.26 * r} L${0.17 * r},${-0.36 * r} L${0.15 * r},${-0.06 * r} Q0,${0.08 * r} ${-0.15 * r},${-0.06 * r} Z`} fill="#e63946" stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
  </g>;
  if (a === 'akubra') return <g transform={`translate(0,${-0.72 * r}) rotate(-6)`}>
    <ellipse cx={0} cy={0.08 * r} rx={0.86 * r} ry={0.16 * r} fill="#9a6b3a" stroke={INK} strokeWidth={sw} />
    <path d={`M${-0.42 * r},${0.06 * r} Q${-0.4 * r},${-0.44 * r} 0,${-0.46 * r} Q${0.4 * r},${-0.44 * r} ${0.42 * r},${0.06 * r} Z`} fill="#b07d46" stroke={INK} strokeWidth={sw} />
    <rect x={-0.42 * r} y={-0.07 * r} width={0.84 * r} height={0.1 * r} fill="#3b2a1a" />
    {[-0.62, -0.46, -0.3].map((x, i) => <g key={i}><line x1={x * r} y1={0.18 * r} x2={x * r} y2={(0.3 + i * 0.03) * r} stroke="#5b4426" strokeWidth={0.02 * r} /><circle cx={x * r} cy={(0.33 + i * 0.03) * r} r={0.03 * r} fill="#6b4a2a" /></g>)}
  </g>;
  if (a === 'hardhat') return <g transform={`translate(0,${-0.7 * r}) rotate(-4)`}>
    <path d={`M${-0.62 * r},${0.1 * r} Q${-0.6 * r},${-0.46 * r} 0,${-0.48 * r} Q${0.6 * r},${-0.46 * r} ${0.62 * r},${0.1 * r} Z`} fill="#ffc400" stroke={INK} strokeWidth={sw} />
    <rect x={-0.72 * r} y={0.04 * r} width={1.44 * r} height={0.1 * r} rx={0.04 * r} fill="#e0a800" stroke={INK} strokeWidth={sw} />
    <rect x={-0.06 * r} y={-0.48 * r} width={0.12 * r} height={0.5 * r} fill="#e0a800" opacity={0.8} />
  </g>;
  if (a === 'cap') return <g transform={`translate(0,${-0.7 * r}) rotate(-8)`}>
    <path d={`M${-0.62 * r},${0.12 * r} Q${-0.6 * r},${-0.42 * r} 0,${-0.44 * r} Q${0.6 * r},${-0.42 * r} ${0.62 * r},${0.12 * r} Z`} fill="#1e3a8a" stroke={INK} strokeWidth={sw} />
    <path d={`M${0.5 * r},${0.1 * r} Q${0.95 * r},${0.05 * r} ${1.1 * r},${0.2 * r} L${0.55 * r},${0.2 * r} Z`} fill="#1e3a8a" stroke={INK} strokeWidth={sw} />
  </g>;
  if (a === 'flower') return <g transform={`translate(${-0.5 * r},${-0.72 * r})`}>
    {[0, 1, 2, 3, 4].map((i) => <ellipse key={i} cx={Math.cos((i * 2 * Math.PI) / 5) * 0.12 * r} cy={Math.sin((i * 2 * Math.PI) / 5) * 0.12 * r} rx={0.11 * r} ry={0.11 * r} fill="#ff9933" stroke={INK} strokeWidth={sw * 0.5} />)}
    <circle r={0.07 * r} fill="#ffd400" />
  </g>;
  return null;
};

// ---------------------------------------------------------------- shading overlay
const Shade: React.FC<{r: number; id: string}> = ({r, id}) => <g>
  <defs>
    <radialGradient id={`hl${id}`} cx="0.32" cy="0.28" r="0.6"><stop offset="0" stopColor="#fff" stopOpacity="0.42" /><stop offset="0.55" stopColor="#fff" stopOpacity="0.05" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
    <radialGradient id={`sh${id}`} cx="0.42" cy="0.38" r="0.68"><stop offset="0.55" stopColor="#120a2a" stopOpacity="0" /><stop offset="0.9" stopColor="#120a2a" stopOpacity="0.28" /><stop offset="1" stopColor="#120a2a" stopOpacity="0.42" /></radialGradient>
  </defs>
  <rect x={-r * 1.6} y={-r * 1.6} width={r * 3.2} height={r * 3.2} fill={`url(#sh${id})`} />
  <rect x={-r * 1.6} y={-r * 1.6} width={r * 3.2} height={r * 3.2} fill={`url(#hl${id})`} />
  <ellipse cx={-0.42 * r} cy={-0.55 * r} rx={0.2 * r} ry={0.1 * r} fill="#fff" opacity={0.55} transform={`rotate(-35 ${-0.42 * r} ${-0.55 * r})`} />
</g>;

// ---------------------------------------------------------------- the character
export type BallProps = {c: string; r: number; e: Expr; t: number; look?: number; lookY?: number; blinkSeed?: number; sx?: number; sy?: number; rot?: number; acc?: string[]; gray?: number; wet?: number};
const NEPAL = (r: number) => {
  // double pennant scaled to fit radius r (character height ~ 2.3r)
  const s = r / 50;
  return {s, d: `M${-45 * s},${-62 * s} L${48 * s},${-6 * s} L${-12 * s},${-6 * s} L${48 * s},${58 * s} L${-45 * s},${58 * s} Z`};
};
export const Ball: React.FC<BallProps> = ({c, r, e, t, look = 0, lookY = 0, blinkSeed = 0, sx = 1, sy = 1, rot = 0, acc = [], gray = 0, wet = 0}) => {
  const id = `${c}${Math.round(r)}`;
  const per = 170 + blinkSeed * 37, ph = (t + blinkSeed * 53) % per;
  const blink = ph < 7 ? 1 : 0;
  const pad = r * 2.2;
  const filt = gray ? `grayscale(${gray})` : undefined;
  if (c === 'NP') {
    const {s, d} = NEPAL(r);
    return <svg width={pad * 2} height={pad * 2} viewBox={`${-pad} ${-pad} ${pad * 2} ${pad * 2}`} style={{overflow: 'visible', filter: filt}}>
      <g transform={`rotate(${rot}) scale(${sx},${sy})`}>
        <clipPath id={`cl${id}`}><path d={d} /></clipPath>
        <path d={d} fill="#003893" stroke={INK} strokeWidth={r * 0.07} strokeLinejoin="round" />
        <path d={d} fill="#DC143C" transform={`scale(0.86) translate(${-2 * s},${0})`} />
        <g clipPath={`url(#cl${id})`}>
          {/* moon */}
          <g transform={`translate(${-22 * s},${-22 * s})`}>
            <path d={`M${-9 * s},${-4 * s} A${9 * s},${9 * s} 0 0 0 ${9 * s},${-4 * s} A${9 * s},${6.5 * s} 0 0 1 ${-9 * s},${-4 * s} Z`} fill="#fff" />
            <circle cx={0} cy={2.5 * s} r={4.2 * s} fill="#fff" />
            {Array.from({length: 8}, (_, i) => { const a = Math.PI * (0.15 + (i * 0.7) / 7); return <path key={i} d={`M${Math.cos(a) * 5 * s},${2.5 * s + Math.sin(a) * 5 * s} L${Math.cos(a) * 7.6 * s},${2.5 * s + Math.sin(a) * 7.6 * s}`} stroke="#fff" strokeWidth={1.8 * s} />; })}
          </g>
          {/* sun */}
          <g transform={`translate(${-22 * s},${34 * s})`}>
            <circle r={6.5 * s} fill="#fff" />
            {Array.from({length: 12}, (_, i) => { const a = (i * Math.PI) / 6; return <path key={i} d={`M${Math.cos(a - 0.15) * 6 * s},${Math.sin(a - 0.15) * 6 * s} L${Math.cos(a) * 11 * s},${Math.sin(a) * 11 * s} L${Math.cos(a + 0.15) * 6 * s},${Math.sin(a + 0.15) * 6 * s} Z`} fill="#fff" />; })}
          </g>
          <g transform={`translate(${6 * s},${-28 * s})`}><Shade r={r * 1.1} id={id} /></g>
          <g transform={`translate(${2 * s},${22 * s})`}><Shade r={r * 0.9} id={id + 'b'} /></g>
        </g>
        <g transform={`translate(${8 * s},${0 * s}) scale(0.82)`}><Eyes r={r} e={e} look={look} lookY={lookY} blink={blink} t={t} /></g>
        {acc.map((a) => <g key={a} transform={`translate(${-10 * s},${-14 * s})`}><Acc a={a} r={r} t={t} /></g>)}
      </g>
    </svg>;
  }
  const ratio = RATIO[c] || 1.5;
  const fw = 2 * r * ratio * 0.95, fh = 2 * r * 1.0;
  return <svg width={pad * 2} height={pad * 2} viewBox={`${-pad} ${-pad} ${pad * 2} ${pad * 2}`} style={{overflow: 'visible', filter: filt}}>
    <g transform={`rotate(${rot}) scale(${sx},${sy})`}>
      <clipPath id={`cl${id}`}><circle r={r} /></clipPath>
      <g clipPath={`url(#cl${id})`}>
        <g transform={`translate(${-fw / 2},${-fh / 2})`}><Flag c={c} w={fw} h={fh} /></g>
        {acc.includes('sweater') && <g>
          <path d={`M${-r},${0.42 * r} Q0,${0.3 * r} ${r},${0.42 * r} V${r} H${-r} Z`} fill="#b71c1c" />
          <path d={`M${-r},${0.42 * r} Q0,${0.3 * r} ${r},${0.42 * r}`} stroke="#f4efe1" strokeWidth={r * 0.08} fill="none" />
          {Array.from({length: 9}, (_, i) => <path key={i} d={`M${-r + i * 0.25 * r},${0.62 * r} l${0.1 * r},${-0.1 * r} l${0.1 * r},${0.1 * r}`} stroke="#f4efe1" strokeWidth={r * 0.04} fill="none" />)}
          {Array.from({length: 5}, (_, i) => <path key={'s' + i} d={star(-0.8 * r + i * 0.4 * r, 0.82 * r, 0.07 * r)} fill="#ffd166" />)}
          <path d={`M${-r},${0.44 * r} Q0,${0.32 * r} ${r},${0.44 * r}`} stroke={INK} strokeWidth={r * 0.03} fill="none" opacity={0.5} />
        </g>}
        {acc.includes('apron') && <g>
          <path d={`M${-0.55 * r},${0.05 * r} Q0,${-0.02 * r} ${0.55 * r},${0.05 * r} L${0.68 * r},${r} H${-0.68 * r} Z`} fill="#fffdf6" stroke={INK} strokeWidth={r * 0.035} />
          {[-0.3, 0, 0.3].map((x) => <path key={x} d={`M${x * r},${0.08 * r} V${r}`} stroke="#74ACDF" strokeWidth={r * 0.07} />)}
          <path d={`M${-0.55 * r},${0.05 * r} L${-0.95 * r},${-0.25 * r} M${0.55 * r},${0.05 * r} L${0.95 * r},${-0.25 * r}`} stroke="#fffdf6" strokeWidth={r * 0.06} />
          <rect x={-0.22 * r} y={0.5 * r} width={0.44 * r} height={0.24 * r} rx={0.05 * r} fill="none" stroke={INK} strokeWidth={r * 0.03} />
        </g>}
        <Shade r={r} id={id} />
        {wet > 0 && Array.from({length: 14}, (_, i) => <circle key={i} cx={(((i * 37) % 17) / 17 - 0.5) * 1.6 * r} cy={(((i * 53) % 13) / 13 - 0.5) * 1.6 * r} r={r * (0.06 + ((i * 7) % 5) * 0.025)} fill="#fffdf2" opacity={0.95 * wet} />)}
      </g>
      <circle r={r} fill="none" stroke={INK} strokeWidth={r * 0.065} />
      <Eyes r={r} e={e} look={look} lookY={lookY} blink={blink} t={t} wide={c === 'IN'} />
      {acc.map((a) => <Acc key={a} a={a} r={r} t={t} />)}
    </g>
  </svg>;
};

// small flat round flag icon (for chat bubbles / subtitles)
export const FlagDot: React.FC<{c: string; s: number}> = ({c, s}) => {
  const r = s / 2;
  if (c === 'NP') return <svg width={s} height={s} viewBox={`${-r} ${-r} ${s} ${s}`}><circle r={r} fill="#DC143C" stroke="#fff" strokeWidth={s * 0.08} /><circle cx={-r * 0.2} cy={-r * 0.25} r={r * 0.2} fill="#fff" /><circle cx={-r * 0.2} cy={r * 0.35} r={r * 0.22} fill="#fff" /></svg>;
  const ratio = RATIO[c] || 1.5;
  return <svg width={s} height={s} viewBox={`${-r} ${-r} ${s} ${s}`}>
    <clipPath id={`fd${c}${s}`}><circle r={r} /></clipPath>
    <g clipPath={`url(#fd${c}${s})`}><g transform={`translate(${-r * ratio},${-r})`}><Flag c={c} w={2 * r * ratio} h={2 * r} /></g></g>
    <circle r={r - s * 0.03} fill="none" stroke="#fff" strokeWidth={s * 0.06} />
  </svg>;
};
export const RectFlag: React.FC<{c: string; w: number}> = ({c, w}) => {
  const h = w / 1.5;
  return <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{borderRadius: w * 0.08, boxShadow: '0 2px 6px rgba(0,0,0,.35)'}}><Flag c={c} w={w} h={h} /></svg>;
};
export const cl01 = cl;
