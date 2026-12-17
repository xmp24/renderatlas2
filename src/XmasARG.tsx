// "Nadie pasó la Navidad con Argentina... excepto UN país" - countryballs, 1080p60 (El Mapa Curioso)
import React from 'react';
import {AbsoluteFill, staticFile, useCurrentFrame, delayRender, continueRender} from 'remotion';
import {Ball, Expr, FlagDot, Flag, INK} from './XmasChars';
import {TL, W, H, clamp, eOut, eIO, back, lerp, hash, NAME, ACC, LINES, SCENES, lineAt, amp, optAt, Char, Bubble, Narration, Shout, CTA, Snow} from './XmasCore';
import {Room, Firework, Lantern} from './XmasRoom';

const fh = delayRender('xmas-fonts');
Promise.all([
  new FontFace('Lilita', `url(${staticFile('lilita.woff2')})`).load(),
  new FontFace('Fredoka', `url(${staticFile('fredoka700.woff2')})`, {weight: '700'}).load(),
  new FontFace('Fredoka', `url(${staticFile('fredoka600.woff2')})`, {weight: '600'}).load(),
]).then((fs) => { fs.forEach((f) => document.fonts.add(f)); continueRender(fh); }).catch(() => continueRender(fh));

export const XMAS_FRAMES = TL.total as number;
const XF = 14;
const PAPER = '#efe3c8', INK2 = '#3b2f24';
const fmtN = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const FWC = ['#ffd166', '#ef476f', '#06d6a0', '#74c0fc', '#ff9f1c', '#e0aaff'];

// small floating embers / heat specks (summer night instead of snow)
const Embers: React.FC<{f: number; n: number; seed?: number; col?: string}> = ({f, n, seed = 0, col = '#ffb45a'}) => <g>{Array.from({length: n}, (_, i) => {
  const per = 260 + hash(i + seed) * 260; const ph = ((f + hash(i * 7 + seed) * per) % per) / per;
  return <circle key={i} cx={hash(i * 3 + seed) * W + Math.sin(f * 0.03 + i) * 30} cy={H - ph * H * 1.1} r={1.5 + hash(i) * 3} fill={col} opacity={(1 - ph) * 0.7} />;
})}</g>;

// ---------------------------------------------------------------- exterior: the house on a summer Christmas Eve
const ExtHouse: React.FC<{f: number}> = ({f}) => <g>
  <rect x={-360} y={-340} width={720} height={340} fill="#f3e6cf" stroke={INK} strokeWidth={7} />
  <path d="M-400,-330 L0,-540 L400,-330 Z" fill="#c4572f" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
  {Array.from({length: 7}, (_, i) => <path key={i} d={`M${-360 + i * 30},${-330 - i * 28} L${360 - i * 30},${-330 - i * 28}`} stroke="#a8461f" strokeWidth={4} />)}
  {Array.from({length: 26}, (_, i) => { const u = i / 25; const x = lerp(-390, 390, u); const y = -330 - (1 - Math.abs(u - 0.5) * 2) * 205 + 10; const on = 0.5 + 0.5 * Math.sin(f * 0.1 + i * 1.9); const col = ['#74acdf', '#ffffff', '#f6b40e', '#74acdf'][i % 4]; return <g key={i}><circle cx={x} cy={y} r={20} fill={col} opacity={on * 0.3} /><circle cx={x} cy={y} r={8} fill={col} opacity={0.4 + 0.6 * on} /></g>; })}
  {[[-270, -260], [120, -260]].map(([x, y], i) => <g key={i}><rect x={x} y={y} width={150} height={120} fill="#ffd27a" stroke={INK} strokeWidth={6} /><rect x={x} y={y} width={150} height={120} fill="#ffb347" opacity={0.25 + 0.08 * Math.sin(f * 0.2 + i)} /><line x1={x + 75} y1={y} x2={x + 75} y2={y + 120} stroke={INK} strokeWidth={4} /><rect x={x - 14} y={y - 8} width={30} height={136} fill="#2f6f9f" stroke={INK} strokeWidth={4} /><rect x={x + 134} y={y - 8} width={30} height={136} fill="#2f6f9f" stroke={INK} strokeWidth={4} /></g>)}
  <rect x={-60} y={-200} width={120} height={200} fill="#7a4a2a" stroke={INK} strokeWidth={6} /><circle cx={40} cy={-100} r={7} fill="#d4a24a" />
  <g transform="translate(-40,-190)"><circle r={34} fill="none" stroke="#2a7d4f" strokeWidth={12} transform="translate(40,40)" /></g>
</g>;
const Ext: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start, d = s.end - s.start;
  const z = 1 + 0.16 * eIO(k / Math.max(1, d)); const px = -60 * eIO(k / Math.max(1, d));
  return <AbsoluteFill style={{overflow: 'hidden', background: '#3b4f8f'}}>
    <div style={{position: 'absolute', inset: 0, transform: `translateX(${px}px) scale(${z})`, transformOrigin: '50% 62%'}}>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs><linearGradient id="exsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3b4f8f" /><stop offset="0.55" stopColor="#c86b7a" /><stop offset="1" stopColor="#f4a35f" /></linearGradient>
          <radialGradient id="sung" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#ffe08a" stopOpacity="0.8" /><stop offset="1" stopColor="#ffe08a" stopOpacity="0" /></radialGradient></defs>
        <rect width={W} height={H} fill="url(#exsky)" />
        <circle cx={1530} cy={560} r={260} fill="url(#sung)" /><circle cx={1530} cy={560} r={96} fill="#ffcf6b" />
        {/* city skyline with the Obelisco */}
        <g fill="#6c3f5e" opacity={0.85}>{Array.from({length: 22}, (_, i) => <rect key={i} x={i * 92 - 20} y={600 - (60 + hash(i) * 170)} width={80} height={260 + hash(i) * 170} />)}<path d="M1180,610 L1200,250 L1210,232 L1220,250 L1240,610 Z" /></g>
        {/* birds */}
        {Array.from({length: 5}, (_, i) => { const x = ((f * (1.4 + i * 0.2) + i * 300) % 2200) - 140; const y = 200 + i * 40 + Math.sin(f * 0.05 + i) * 12; const w = Math.sin(f * 0.3 + i) * 8; return <path key={i} d={`M${x - 16},${y + w} Q${x - 8},${y - 6} ${x},${y} Q${x + 8},${y - 6} ${x + 16},${y + w}`} stroke="#3b2340" strokeWidth={4} fill="none" />; })}
        <path d="M0,700 Q300,650 640,690 T1300,680 T1920,700 V1080 H0 Z" fill="#5f8f4a" />
        {/* jacaranda + palm */}
        <g transform={`translate(330,780) rotate(${Math.sin(f * 0.02) * 1.5})`}><rect x={-14} y={-260} width={28} height={260} fill="#6b4423" />{Array.from({length: 9}, (_, i) => <circle key={i} cx={Math.cos(i * 0.7) * 120} cy={-300 + Math.sin(i * 0.7) * 70} r={90} fill={i % 2 ? '#9b72cf' : '#b48be0'} stroke={INK} strokeWidth={4} />)}</g>
        <path d="M0,820 Q480,780 960,800 T1920,800 V1080 H0 Z" fill="#7fae5a" />
        <g transform="translate(960,860)"><ExtHouse f={f} /></g>
        {/* asado smoke behind the wall */}
        {Array.from({length: 7}, (_, i) => { const ph = ((f * 0.7 + i * 34) % 240) / 240; return <circle key={i} cx={1380 + ph * 120 + Math.sin(f * 0.04 + i) * 18} cy={720 - ph * 520} r={26 + ph * 60} fill="#e9e2db" opacity={(1 - ph) * 0.6} />; })}
        <g transform="translate(1380,880)"><rect x={-230} y={-130} width={460} height={130} fill="#b8653f" stroke={INK} strokeWidth={6} />{Array.from({length: 4}, (_, r) => Array.from({length: 8}, (_, c) => <rect key={r * 9 + c} x={-230 + c * 58 + (r % 2) * 29} y={-130 + r * 32} width={56} height={30} fill="none" stroke="#8e4429" strokeWidth={3} />))}<rect x={-80} y={-190} width={160} height={60} fill="#3b3b44" stroke={INK} strokeWidth={5} /></g>
        {/* thermometer sign */}
        <g transform={`translate(540,880) rotate(${Math.sin(f * 0.05) * 2})`}><rect x={-6} y={-150} width={12} height={150} fill="#5a3a1e" /><rect x={-90} y={-230} width={180} height={90} rx={20} fill="#fff7e0" stroke={INK} strokeWidth={5} /><text y={-170} textAnchor="middle" fontFamily="Lilita" fontSize={50} fill="#e85d04">34 °C</text></g>
        {/* heat shimmer */}
        {Array.from({length: 6}, (_, i) => <path key={i} d={`M${200 + i * 300},${960 + Math.sin(f * 0.08 + i) * 6} q30,-12 60,0 t60,0`} stroke="#fff" strokeWidth={3} fill="none" opacity={0.25} />)}
        <Embers f={f} n={30} />
      </svg>
    </div>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 60%, rgba(0,0,0,0) 45%, rgba(20,5,20,.45) 100%)'}} />
    {s.p.title && <div style={{position: 'absolute', left: 0, right: 0, top: 70, display: 'flex', justifyContent: 'center', transform: `translateY(${(1 - eOut(k / 18)) * -120}px)`}}>
      <div style={{padding: '14px 40px', borderRadius: 18, background: 'rgba(255,253,246,.95)', border: `5px solid ${INK}`, fontFamily: 'Lilita', fontSize: 56, color: '#c1121f', boxShadow: '0 10px 0 rgba(0,0,0,.35)', whiteSpace: 'nowrap'}}>☀ {s.p.title} ☀</div>
    </div>}
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- title card
const TitleCard: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start;
  return <AbsoluteFill style={{overflow: 'hidden'}}>
    <AbsoluteFill style={{filter: 'blur(14px) saturate(.7) brightness(.75)', transform: `scale(${1.1 + k * 0.0006})`}}><Room s={SCENES[0]} f={SCENES[0].end - 2} /></AbsoluteFill>
    <svg width={W} height={H} style={{position: 'absolute'}}><Embers f={f} n={50} col="#ffd9a0" /></svg>
    <div style={{position: 'absolute', left: 410, top: 320, width: 1100, padding: '40px 0 46px', borderRadius: 30, background: 'rgba(255,255,255,.22)', border: '3px solid rgba(255,255,255,.55)', boxShadow: '0 30px 80px rgba(0,0,0,.4)', textAlign: 'center', transform: `scale(${back(k / 14)})`}}>
      <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 60, color: '#fff', letterSpacing: 6, textShadow: '0 3px 0 rgba(0,0,0,.3)'}}>NADIE VINO...</div>
      <div style={{fontFamily: 'Lilita', fontSize: 136, lineHeight: 1.05, color: '#ffd166', WebkitTextStroke: `5px ${INK}`, textShadow: `0 10px 0 ${INK}`, transform: `scale(${back((k - 34) / 14)})`}}>EXCEPTO UNO</div>
    </div>
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- text messages montage
const Msgs: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start;
  const texts: [string, string][] = TL.texts;
  const jl = LINES.find((l) => l.o.japan && l.start >= s.start && l.start < s.end);
  const jk = jl ? f - jl.start : -1;
  const nShown = Math.min(texts.length, Math.max(0, Math.floor((k - 50) / 42) + 1));
  const eAR: Expr = k > 260 ? 'angry' : k > 70 ? 'sad' : 'shock';
  const z = 1 + 0.05 * clamp(k / 600);
  return <AbsoluteFill style={{overflow: 'hidden', background: 'radial-gradient(ellipse at 40% 50%, #1f4e79, #0b1a33)'}}>
    <svg width={W} height={H} style={{position: 'absolute'}}>{Array.from({length: 26}, (_, i) => <circle key={i} cx={hash(i * 3) * W} cy={hash(i * 7) * H} r={30 + hash(i) * 70} fill={['#74acdf', '#ffffff', '#f6b40e', '#ff595e'][i % 4]} opacity={0.1 + 0.06 * Math.sin(f * 0.05 + i)} />)}<Embers f={f} n={30} col="#ffffff" /></svg>
    <div style={{position: 'absolute', inset: 0, transform: `scale(${z})`}}>
      <div style={{position: 'absolute', left: 700, top: 60, width: 520, height: 960, borderRadius: 64, background: '#111', border: `8px solid ${INK}`, boxShadow: '0 40px 80px rgba(0,0,0,.5)', transform: `translateY(${(1 - eOut(k / 20)) * 600}px) rotate(${-2 + Math.sin(f * 0.03)}deg)`}}>
        <div style={{position: 'absolute', left: 16, top: 16, right: 16, bottom: 16, borderRadius: 50, background: '#ece5dd', overflow: 'hidden'}}>
          <div style={{height: 96, background: '#075e54', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, fontFamily: 'Fredoka', fontWeight: 700, fontSize: 28, color: '#fff'}}><FlagDot c="AR" s={44} />Nochebuena 🔥 (195)</div>
          {texts.map(([c, t], i) => { const u = back((k - 50 - i * 42) / 12); if (i >= nShown) return null; const big = c === 'JP' && jk >= 0; return <div key={c} style={{margin: '18px 18px 0', display: 'flex', gap: 12, alignItems: 'flex-start', transform: `scale(${u * (big ? 1.06 : 1)})`, transformOrigin: 'left center'}}>
            <FlagDot c={c} s={52} />
            <div style={{background: big ? '#fff3b0' : '#fff', borderRadius: 22, padding: '10px 18px', border: big ? `4px solid ${INK}` : '2px solid #e2e2e2', maxWidth: 360}}>
              <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 20, color: '#8e8e93'}}>{NAME[c]}</div>
              <div style={{fontFamily: 'Fredoka', fontWeight: 600, fontSize: 26, color: INK, lineHeight: 1.18}}>{t}</div>
            </div>
          </div>; })}
        </div>
      </div>
      {texts.map(([c], i) => { const kk = k - 50 - i * 42; if (kk < 0 || kk > 30) return null; return <div key={'n' + c} style={{position: 'absolute', left: 1250, top: 180 + i * 60, fontFamily: 'Lilita', fontSize: 54, color: '#ff4d4d', WebkitTextStroke: `3px ${INK}`, opacity: 1 - kk / 30, transform: `translateY(${-kk * 2}px)`}}>✘ CANCELÓ</div>; })}
      {jk >= 0 && jl && f < jl.end + 30 && <div style={{position: 'absolute', left: 1290, top: 380, transform: `scale(${back(jk / 14)}) rotate(4deg)`}}>
        <svg width={480} height={400} viewBox="0 0 480 400"><rect x={20} y={20} width={440} height={300} rx={26} fill="#fffaf0" stroke={INK} strokeWidth={8} /><g transform="translate(130,190)"><path d="M-70,-70 H70 L56,90 H-56 Z" fill="#fff" stroke={INK} strokeWidth={6} />{[-46, 0, 46].map((x, i) => <path key={i} d={`M${x - 10},-70 L${x * 0.8 - 8},90 H${x * 0.8 + 8} L${x + 10},-70 Z`} fill="#c1121f" />)}{[-36, 0, 36].map((x) => <ellipse key={x} cx={x} cy={-84} rx={30} ry={22} fill="#c8742c" stroke={INK} strokeWidth={4} />)}</g>{Array.from({length: 5}, (_, i) => <g key={i} transform={`translate(${250 + i * 42},${210 + Math.sin(f * 0.15 + i) * 4})`}><circle r={18} fill="#fff" stroke={INK} strokeWidth={4} /><circle r={7} fill="#BC002D" /></g>)}<text x={330} y={110} textAnchor="middle" fontFamily="Lilita" fontSize={58} fill="#c1121f">3 HORAS</text><text x={330} y={160} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={30} fill={INK}>DE COLA</text></svg>
      </div>}
      <Char a={{c: 'AR', x: 330, y: 850, r: 130, e: eAR, look: 1, lookY: -0.3}} f={f} ex={{acc: ['apron', 'santahat']}} />
    </div>
    <Narration f={f} />
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- the Andes: Chile crosses the cordillera with pan de pascua
const Mount: React.FC<{x: number; y: number; w: number; h: number; col: string; snow: string; seed: number}> = ({x, y, w, h, col, snow, seed}) => {
  const j = (i: number) => (hash(seed * 31 + i) - 0.5) * h * 0.18;
  const d = `M${x - w / 2},${y} L${x - w * 0.2},${y - h * 0.62 + j(1)} L${x - w * 0.05},${y - h * 0.8 + j(2)} L${x},${y - h} L${x + w * 0.12},${y - h * 0.78 + j(3)} L${x + w * 0.28},${y - h * 0.55 + j(4)} L${x + w / 2},${y} Z`;
  const s = `M${x - w * 0.13},${y - h * 0.72} L${x - w * 0.05},${y - h * 0.8 + j(2)} L${x},${y - h} L${x + w * 0.12},${y - h * 0.78 + j(3)} L${x + w * 0.17},${y - h * 0.7} L${x + w * 0.07},${y - h * 0.74} L${x},${y - h * 0.68} L${x - w * 0.06},${y - h * 0.75} Z`;
  return <g><path d={d} fill={col} stroke={INK} strokeWidth={5} strokeLinejoin="round" /><path d={s} fill={snow} /></g>;
};
const Cristo: React.FC<{s?: number}> = ({s = 1}) => <g transform={`scale(${s})`}>
  <path d="M-70,0 L-50,-160 H50 L70,0 Z" fill="#8f8a83" stroke={INK} strokeWidth={6} />
  <rect x={-60} y={-185} width={120} height={28} fill="#a7a19a" stroke={INK} strokeWidth={5} />
  <path d="M-26,-185 L-18,-330 H18 L26,-185 Z" fill="#6f8a7a" stroke={INK} strokeWidth={5} />
  <path d="M-90,-300 L90,-300 L84,-288 L-84,-288 Z" fill="#6f8a7a" stroke={INK} strokeWidth={4} />
  <circle cy={-350} r={22} fill="#6f8a7a" stroke={INK} strokeWidth={5} />
  <path d="M8,-280 V-160 M-20,-250 H36" stroke="#4f6a5a" strokeWidth={8} />
</g>;
const PanTray: React.FC<{f: number}> = ({f}) => <g>
  <ellipse cx={0} cy={0} rx={120} ry={18} fill="#c0c6cf" stroke={INK} strokeWidth={5} />
  <path d="M-80,-4 Q-80,-80 0,-84 Q80,-80 80,-4 Z" fill="#8a4b1c" stroke={INK} strokeWidth={5} />
  {Array.from({length: 9}, (_, i) => <circle key={i} cx={-55 + (i % 5) * 28} cy={-24 - Math.floor(i / 5) * 26} r={7} fill={['#e63946', '#2a9d5c', '#ffd166'][i % 3]} stroke={INK} strokeWidth={2} />)}
  <path d="M-60,-70 Q0,-96 60,-70" stroke="#fff" strokeWidth={10} fill="none" opacity={0.9} />
  {[0, 1].map((i) => <path key={i} d={`M${-20 + i * 40},-100 q-12,-24 0,-48`} stroke="#fff" strokeWidth={5} fill="none" opacity={0.25 + 0.2 * Math.sin(f * 0.1 + i)} />)}
</g>;
const Andes: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start, s0 = s.start, s1 = s.end;
  const tr = optAt(f, 'trek', s0, s1); const st = (tr.v as number) || (s.p.after ? 4 : 1); const tk = f - (tr.at > 0 ? tr.at : s0);
  const z = st === 1 ? lerp(0.82, 0.95, eIO(k / 400)) : st === 2 ? lerp(1.05, 1.15, eIO(tk / 300)) : st === 3 ? lerp(0.95, 1.05, eIO(tk / 300)) : lerp(1.3, 1.42, eIO(tk / 300));
  const walk = f * 2.0;
  const gust = Math.max(0, Math.sin(f * 0.04)) ** 6;
  const step = Math.abs(Math.sin(f * 0.13));
  const cx = 880, cy = 840 - step * 12;
  const lastL = lineAt(f);
  const alt = Math.round(st === 1 ? 2900 + k * 0.6 : st === 2 ? 3400 + tk * 0.4 : 3832);
  const cristoX = st === 3 ? lerp(2200, 1450, eOut(tk / 140)) : st === 4 ? 1450 - tk * 0.8 - 400 : 9999;
  return <AbsoluteFill style={{overflow: 'hidden', background: '#0a1230'}}>
    <div style={{position: 'absolute', inset: 0, transform: `scale(${z})`, transformOrigin: `${cx}px 700px`}}>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs><linearGradient id="ansky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#060b24" /><stop offset="1" stopColor="#2b3a6e" /></linearGradient></defs>
        <rect width={W} height={H} fill="url(#ansky)" />
        {Array.from({length: 120}, (_, i) => <circle key={i} cx={hash(i * 3) * W} cy={hash(i * 5) * 560} r={1 + hash(i) * 2.2} fill="#fff" opacity={0.3 + 0.6 * Math.abs(Math.sin(f * 0.03 + i))} />)}
        <circle cx={1580} cy={170} r={64} fill="#f6f1d5" /><circle cx={1580} cy={170} r={130} fill="#f6f1d5" opacity={0.08} />
        <g transform={`translate(${-(walk * 0.1) % 900},0)`}>{Array.from({length: 4}, (_, i) => <Mount key={i} x={i * 900 + 300} y={760} w={1100} h={560} col="#3c4f86" snow="#e9f0ff" seed={i} />)}</g>
        <g transform={`translate(${-(walk * 0.3) % 700},0)`}>{Array.from({length: 5}, (_, i) => <Mount key={i} x={i * 700 + 100} y={820} w={820} h={380} col="#4d5f97" snow="#f4f8ff" seed={i + 10} />)}</g>
        {cristoX < 2400 && <g transform={`translate(${cristoX},770)`}><Cristo s={1.15} /><g transform="translate(-170,-20)"><rect x={-4} y={-170} width={8} height={170} fill={INK} /><g transform="translate(4,-170)"><svg width={90} height={60} viewBox="0 0 90 60"><Flag c="CL" w={90} h={60} /></svg></g></g><g transform="translate(150,-20)"><rect x={-4} y={-170} width={8} height={170} fill={INK} /><g transform="translate(4,-170)"><svg width={90} height={60} viewBox="0 0 90 60"><Flag c="AR" w={90} h={60} /></svg></g></g></g>}
        <path d="M0,840 Q480,800 960,830 T1920,820 V1080 H0 Z" fill="#dfe7f6" stroke={INK} strokeWidth={5} />
        <g transform={`translate(${-(walk) % 260},0)`}>{Array.from({length: 10}, (_, i) => <ellipse key={i} cx={i * 260 + 120} cy={930 + (i % 2) * 30} rx={22} ry={9} fill="#b8c7dc" />)}</g>
        {st === 4 && <g transform={`translate(${lerp(2100, 1560, eOut(tk / 120))},850) rotate(-4)`}><rect x={-6} y={-200} width={12} height={200} fill="#5a3a1e" /><rect x={-170} y={-260} width={340} height={90} rx={10} fill="#1d4e89" stroke="#fff" strokeWidth={6} /><text y={-202} textAnchor="middle" fontFamily="Lilita" fontSize={42} fill="#fff">ARGENTINA →</text></g>}
      </svg>
      <svg width={W} height={H} style={{position: 'absolute', pointerEvents: 'none'}}>{Array.from({length: 7}, (_, i) => <ellipse key={i} cx={cx - 120 - i * 110 - (walk % 110)} cy={cy + 125 + (i % 2) * 16} rx={24} ry={9} fill="#a9b8cf" opacity={1 - i * 0.12} />)}</svg>
      <Char a={{c: 'CL', x: cx, y: cy, r: 118, e: (lastL && lastL.spk === 'CL' && f < lastL.end + 10 ? (st === 4 ? 'angry' : 'happy') : 'calm') as Expr, look: 1, lookY: 0.1}} f={f} ex={{rot: -4 - gust * 6, acc: ['scarf', 'beanie', 'snowcap']}} />
      <svg width={W} height={H} style={{position: 'absolute', pointerEvents: 'none', overflow: 'visible'}}><g transform={`translate(${cx + Math.sin(f * 0.13) * 6},${cy - 150 - step * 4}) rotate(${Math.sin(f * 0.07) * 4})`}><PanTray f={f} /></g>
        <g transform={`translate(${cx + 120},${cy + 10}) rotate(${-10 + Math.sin(f * 0.13) * 6})`}><rect x={-16} y={-70} width={32} height={90} rx={10} fill="#c9a27a" stroke={INK} strokeWidth={4} /><rect x={-8} y={-96} width={16} height={28} fill="#5a3a1e" stroke={INK} strokeWidth={3} /><rect x={-16} y={-40} width={32} height={26} fill="#fff7e0" /></g></svg>
    </div>
    <svg width={W} height={H} style={{position: 'absolute'}}><Snow f={f} n={180} w={W} h={H} sp={3.2} wind={-2 - gust * 5} size={1.2} />{Array.from({length: 12}, (_, i) => { const x = W - (((hash(i) * W * 1.5 + f * (40 + gust * 40)) % (W * 1.5))); const y = hash(i * 7) * H; return <line key={i} x1={x} y1={y} x2={x + 260} y2={y - 20} stroke="#fff" strokeWidth={3} opacity={0.15 + gust * 0.3} />; })}</svg>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 60%, rgba(0,0,0,0) 35%, rgba(0,0,15,.55) 100%)'}} />
    {k < 160 && !s.p.after && <div style={{position: 'absolute', left: 50, bottom: 50, padding: '12px 26px', borderRadius: 14, background: 'rgba(10,16,40,.85)', fontFamily: 'Lilita', fontSize: 40, color: '#a0e7ff', letterSpacing: 2, transform: `translateY(${(1 - eOut(k / 20)) * 80}px)`}}>MIENTRAS TANTO · EN LA CORDILLERA</div>}
    <div style={{position: 'absolute', right: 40, top: 40, padding: '10px 22px', borderRadius: 14, background: 'rgba(255,255,255,.92)', border: `4px solid ${INK}`, fontFamily: 'Lilita', fontSize: 34, color: INK, display: 'flex', gap: 14, alignItems: 'center'}}><FlagDot c="CL" s={36} />⛰ {fmtN(alt)} m · −{6 + Math.round(gust * 4)} °C</div>
    {lastL && lastL.spk === 'CL' && lastL.start >= s0 && <Bubble l={lastL} f={f} x={(cx - 960) * z + 960} y={(cy - 260 - 700) * z + 700} />}
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- the gate: Chile arrives at 23:59
const Gate: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start;
  const op = eOut((k - 6) / 40);
  const lastL = lineAt(f);
  const cur = lastL && lastL.start >= s.start ? lastL : null;
  const eAR: Expr = cur && cur.spk === 'AR' ? (cur.o.expr || 'shock') : k < 80 ? 'shock' : 'happy';
  const eCL: Expr = cur && cur.spk === 'CL' ? 'happy' : 'calm';
  const z = 1 + 0.06 * clamp(k / 700); const pan = -40 * clamp(k / 700);
  return <AbsoluteFill style={{overflow: 'hidden', background: '#0e1630'}}>
    <div style={{position: 'absolute', inset: 0, transform: `translateX(${pan}px) scale(${z})`}}>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs><radialGradient id="spill" cx="0.3" cy="0.6" r="0.6"><stop offset="0" stopColor="#ffcf7a" stopOpacity="0.75" /><stop offset="1" stopColor="#ffcf7a" stopOpacity="0" /></radialGradient></defs>
        <rect width={W} height={H} fill="#121d48" />
        {Array.from({length: 60}, (_, i) => <circle key={i} cx={hash(i * 3) * W} cy={hash(i * 5) * 400} r={1 + hash(i) * 2} fill="#fff" opacity={0.3 + 0.5 * Math.abs(Math.sin(f * 0.03 + i))} />)}
        {/* brick wall */}
        <rect x={0} y={260} width={W} height={620} fill="#b8653f" />
        {Array.from({length: 16}, (_, r) => Array.from({length: 22}, (_, c) => <rect key={r * 23 + c} x={c * 92 + (r % 2) * 46 - 46} y={260 + r * 39} width={90} height={37} fill="none" stroke="#8e4429" strokeWidth={3} />))}
        {/* string lights on the wall */}
        {Array.from({length: 30}, (_, i) => { const x = i * 66 + 20; const y = 280 + Math.sin(i * 0.9) * 18 + 20; const on = 0.5 + 0.5 * Math.sin(f * 0.1 + i * 1.7); const col = ['#74acdf', '#fff', '#f6b40e'][i % 3]; return <g key={i}><circle cx={x} cy={y} r={18} fill={col} opacity={on * 0.3} /><circle cx={x} cy={y} r={7} fill={col} /></g>; })}
        {/* gate opening: warm patio behind */}
        <rect x={360} y={330} width={520} height={550} fill="#ffcf7a" stroke={INK} strokeWidth={8} />
        <rect x={360} y={330} width={520} height={550} fill="#ffb347" opacity={0.3 + 0.08 * Math.sin(f * 0.2)} />
        {Array.from({length: 5}, (_, i) => { const ph = ((f * 0.8 + i * 40) % 200) / 200; return <circle key={i} cx={520 + ph * 80 + Math.sin(f * 0.05 + i) * 10} cy={700 - ph * 400} r={20 + ph * 40} fill="#fff" opacity={(1 - ph) * 0.35} />; })}
        {/* iron gate leaves */}
        {[0, 1].map((side) => { const sc = 1 - op * 0.82; return <g key={side} transform={`translate(${side ? 880 : 360},330) scale(${side ? -sc : sc},1)`}><rect width={260} height={550} fill="none" stroke={INK} strokeWidth={10} />{Array.from({length: 9}, (_, i) => <line key={i} x1={14 + i * 29} y1={0} x2={14 + i * 29} y2={550} stroke={INK} strokeWidth={8} />)}<path d="M0,120 H260 M0,430 H260" stroke={INK} strokeWidth={10} />{Array.from({length: 9}, (_, i) => <path key={'p' + i} d={`M${6 + i * 29},0 l8,-24 l8,24`} fill={INK} />)}</g>; })}
        <path d="M0,880 H1920 V1080 H0 Z" fill="#8a8f99" />{Array.from({length: 12}, (_, i) => <line key={i} x1={i * 170} y1={880} x2={i * 170 - 80} y2={1080} stroke="#6e737c" strokeWidth={4} />)}
        <ellipse cx={620} cy={940} rx={620 * op} ry={130 * op} fill="url(#spill)" />
        {/* house number + mailbox */}
        <g transform="translate(1000,420)"><rect x={-70} y={-40} width={140} height={80} rx={10} fill="#1d4e89" stroke="#fff" strokeWidth={5} /><text y={18} textAnchor="middle" fontFamily="Lilita" fontSize={50} fill="#fff">1816</text></g>
        {/* snow falling off Chile */}
        {Array.from({length: 12}, (_, i) => { const t = ((k * 1.2 + i * 18) % 90) / 90; return <circle key={i} cx={1380 + (hash(i) - 0.5) * 220} cy={620 + t * 260} r={4 + hash(i * 3) * 4} fill="#fff" opacity={1 - t} />; })}
      </svg>
      <Char a={{c: 'AR', x: 620, y: 770, r: 128, e: eAR, look: 1}} f={f} ex={{dy: (1 - op) * 30, acc: ['apron', 'santahat']}} />
      <Char a={{c: 'CL', x: 1380, y: 780, r: 128, e: eCL, look: -1}} f={f} ex={{acc: ['scarf', 'beanie', 'snowcap'], rot: -3}} />
      <svg width={W} height={H} style={{position: 'absolute', pointerEvents: 'none', overflow: 'visible'}}><g transform={`translate(1560,${800 + Math.sin(f * 0.08) * 4}) scale(0.8)`}><PanTray f={f} /></g>
        <g transform={`translate(1210,${820 + Math.sin(f * 0.09) * 5}) rotate(-8)`}><rect x={-20} y={-80} width={40} height={104} rx={12} fill="#c9a27a" stroke={INK} strokeWidth={5} /><rect x={-10} y={-110} width={20} height={32} fill="#5a3a1e" stroke={INK} strokeWidth={4} /><rect x={-20} y={-46} width={40} height={30} fill="#fff7e0" /><text y={-25} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={11} fill={INK}>COLA DE MONO</text></g></svg>
    </div>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 40% 60%, rgba(0,0,0,0) 40%, rgba(0,0,20,.5) 100%)'}} />
    <div style={{position: 'absolute', right: 40, top: 40, padding: '8px 24px', borderRadius: 14, background: '#111', border: `4px solid ${INK}`, fontFamily: 'Lilita', fontSize: 56, color: '#ff4d4d', letterSpacing: 3}}>23:59</div>
    {cur && (cur.spk === 'AR' || cur.spk === 'CL') && <Bubble l={cur} f={f} x={((cur.spk === 'CL' ? 1380 : 620) - 960) * z + 960 + pan} y={((cur.spk === 'CL' ? 780 : 770) - 160 - 540) * z + 540} />}
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- midnight sky: fireworks and paper lanterns
const Sky: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start;
  const lastL = lineAt(f);
  const cur = lastL && lastL.start >= s.start ? lastL : null;
  const tst = optAt(f, 'toast', s.start, s.end); const tK = tst.v ? f - tst.at : -1;
  const up = lerp(0, -160, eIO(k / Math.max(1, s.end - s.start)));
  const crowd = ['BR', 'UY', 'MX', 'IT', 'CO', 'PE', 'ES', 'US', 'JP', 'DE'];
  return <AbsoluteFill style={{overflow: 'hidden', background: '#060b24'}}>
    <div style={{position: 'absolute', inset: 0, transform: `translateY(${-up * 0.4}px)`}}>
      <svg width={W} height={H + 200} style={{position: 'absolute', top: -100}}>
        <defs><linearGradient id="skyg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#050a22" /><stop offset="1" stopColor="#24326a" /></linearGradient></defs>
        <rect width={W} height={H + 200} fill="url(#skyg)" />
        {Array.from({length: 100}, (_, i) => <circle key={i} cx={hash(i * 3) * W} cy={hash(i * 5) * 700} r={1 + hash(i) * 2} fill="#fff" opacity={0.3 + 0.5 * Math.abs(Math.sin(f * 0.03 + i))} />)}
        {Array.from({length: 10}, (_, i) => { const per = 95 + i * 13; const ph = ((f + i * 41) % per) / per; return <Firework key={i} x={160 + ((i * 397) % 1650)} y={160 + (i % 4) * 90} ph={ph * 1.25} col={FWC[i % FWC.length]} r={110 + (i % 3) * 40} />; })}
        {Array.from({length: 22}, (_, i) => { const ph = ((f * 0.9 + i * 70) % 900) / 900; return <Lantern key={i} x={60 + ((i * 263) % 1820)} y={1000 - ph * 1050} s={1.1 - ph * 0.6} f={f} i={i} />; })}
        <g fill="#0d1233">{Array.from({length: 24}, (_, i) => <rect key={i} x={i * 84 - 20} y={1000 - (80 + hash(i + 5) * 200)} width={76} height={400} />)}<path d="M1180,1010 L1200,600 L1210,580 L1220,600 L1240,1010 Z" /></g>
        {Array.from({length: 24}, (_, i) => Array.from({length: 4}, (_, j) => hash(i * 9 + j) > 0.5 ? <rect key={i * 5 + j} x={i * 84 + 10 + (j % 2) * 26} y={1000 - (60 + hash(i + 5) * 180) + Math.floor(j / 2) * 40 + 30} width={14} height={18} fill="#ffd27a" opacity={0.8} /> : null))}
      </svg>
    </div>
    {/* terrace: everybody watching */}
    <svg width={W} height={H} style={{position: 'absolute'}}><rect y={820} width={W} height={260} fill="#1a1530" /><path d="M0,820 H1920" stroke="#3a3060" strokeWidth={8} />{Array.from({length: 25}, (_, i) => <rect key={i} x={i * 80} y={760} width={12} height={60} fill="#3a3060" />)}<rect y={752} width={W} height={12} fill="#3a3060" /></svg>
    {crowd.map((c, i) => <Char key={c} a={{c, x: i < 5 ? 100 + i * 150 : 1260 + (i - 5) * 150, y: 830 + (i % 2) * 18, r: 64, e: 'laugh', look: 0, lookY: -0.8}} f={f + i * 11} ex={{acc: ACC[c]}} />).filter((_, i) => true)}
    <Char a={{c: 'AR', x: 860, y: 790, r: 112, e: cur && cur.spk === 'AR' ? 'laugh' : 'happy', look: 0.6, lookY: -0.6}} f={f} ex={{acc: ['apron', 'santahat']}} />
    <Char a={{c: 'CL', x: 1080, y: 795, r: 110, e: 'happy', look: -0.6, lookY: -0.6}} f={f} ex={{acc: ['scarf', 'beanie']}} />
    <svg width={W} height={H} style={{position: 'absolute', pointerEvents: 'none'}}>{[[960 - 50, 1], [960 + 50, -1]].map(([x, d], i) => { const lift = tK >= 0 ? eOut(tK / 14) : 0; return <g key={i} transform={`translate(${x + 10 - d * (1 - lift) * 40},${740 - lift * 70}) rotate(${d * (1 - lift) * -20})`}><path d="M-18,-50 L18,-50 L10,10 L-10,10 Z" fill="#fff8e1" stroke={INK} strokeWidth={4} opacity={0.9} /><rect x={-14} y={-40} width={28} height={40} fill="#ffd166" opacity={0.8} /><rect x={-3} y={10} width={6} height={30} fill="#fff" stroke={INK} strokeWidth={2} /><rect x={-16} y={38} width={32} height={6} fill="#fff" stroke={INK} strokeWidth={2} /></g>; })}
      {tK >= 0 && tK < 40 && Array.from({length: 12}, (_, i) => { const a = (i / 12) * Math.PI * 2; const r = 30 + tK * 4; return <circle key={i} cx={960 + Math.cos(a) * r} cy={640 + Math.sin(a) * r} r={6} fill="#ffd166" opacity={1 - tK / 40} />; })}</svg>
    <div style={{position: 'absolute', left: 0, right: 0, top: 60, display: 'flex', justifyContent: 'center'}}><div style={{padding: '10px 34px', borderRadius: 16, background: 'rgba(255,253,246,.95)', border: `5px solid ${INK}`, fontFamily: 'Lilita', fontSize: 52, color: '#c1121f', transform: `scale(${back(k / 14)})`}}>🎆 25 DE DICIEMBRE · 00:00 🎆</div></div>
    {cur && (cur.spk === 'AR' || cur.spk === 'CL') && <Bubble l={cur} f={f} x={cur.spk === 'AR' ? 760 : 1180} y={600} />}
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- fact cutaways (beige illustrated + DATO REAL tag)
const CutFrame: React.FC<{k: number; label: string; year: string; src: string; children: any}> = ({k, label, year, src, children}) => <AbsoluteFill style={{background: PAPER, overflow: 'hidden'}}>
  <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>{Array.from({length: 40}, (_, i) => <circle key={i} cx={hash(i * 13) * W} cy={hash(i * 7) * H} r={40 + hash(i) * 120} fill="#e6d6b4" opacity={0.25} />)}</svg>
  {children}
  <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 96, background: 'rgba(59,47,36,.94)', transform: `translateY(${(1 - eOut(k / 18)) * 100}px)`, display: 'flex', alignItems: 'center', padding: '0 40px', gap: 22}}>
    <div style={{padding: '6px 16px', borderRadius: 10, background: '#2a9d5c', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 24, color: '#fff', letterSpacing: 1.5, whiteSpace: 'nowrap', transform: `scale(${back((k - 8) / 12)})`}}>✔ DATO REAL</div>
    <div style={{display: 'flex', flexDirection: 'column', minWidth: 0}}>
      <div style={{fontFamily: 'Lilita', fontSize: 36, color: '#f6e7c1', letterSpacing: 2, lineHeight: 1.05, whiteSpace: 'nowrap'}}>{label}</div>
      <div style={{fontFamily: 'Fredoka', fontWeight: 600, fontSize: 19, color: '#cdbb93', whiteSpace: 'nowrap'}}>Fuente: {src}</div>
    </div>
    <div style={{marginLeft: 'auto', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 28, color: '#ffd166', letterSpacing: 2, whiteSpace: 'nowrap'}}>{year}</div>
  </div>
  <AbsoluteFill style={{boxShadow: 'inset 0 0 200px rgba(90,60,20,.35)'}} />
</AbsoluteFill>;
const Peek: React.FC<{c: string; f: number; k: number; x?: number; e?: Expr; acc?: string[]}> = ({c, f, k, x = 1660, e = 'happy', acc}) => <div style={{position: 'absolute', left: x - 242, bottom: 60 + (1 - eOut((k - 20) / 20)) * -260, width: 484, height: 484}}>
  <Ball c={c} r={110} e={e} t={f} look={x > 960 ? -1 : 1} lookY={-0.5} rot={-8 + Math.sin(f * 0.08) * 5} acc={acc || ACC[c] || []} blinkSeed={2} sy={1 + amp(c, f) * 0.08} />
</div>;
const Big: React.FC<{x: number; y: number; k: number; t0: number; children: any; size?: number; color?: string; rot?: number}> = ({x, y, k, t0, children, size = 90, color = '#c1121f', rot = -4}) => <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${back((k - t0) / 16)}) rotate(${rot}deg)`, fontFamily: 'Lilita', fontSize: size, color, WebkitTextStroke: `4px ${INK2}`, textShadow: `0 6px 0 ${INK2}`, whiteSpace: 'nowrap'}}>{children}</div>;
const FlagPole: React.FC<{c: string; x: number; y: number; w: number; f: number}> = ({c, x, y, w, f}) => {
  const h = w * 0.66; const wav = (i: number) => Math.sin(f * 0.12 + i) * 5;
  const d = `M0,0 Q${w / 3},${wav(1)} ${(2 * w) / 3},${wav(2)} T${w},${wav(3)} V${h + wav(3)} Q${(2 * w) / 3},${h + wav(2)} ${w / 3},${h + wav(1)} T0,${h} Z`;
  return <g transform={`translate(${x},${y})`}><line x1={0} y1={0} x2={0} y2={h * 3} stroke={INK2} strokeWidth={6} /><clipPath id={`fp${c}${x}`}><path d={d} /></clipPath><g clipPath={`url(#fp${c}${x})`}><Flag c={c} w={w} h={h + 10} /></g><path d={d} fill="none" stroke={INK2} strokeWidth={4} /></g>;
};
const Arc: React.FC<{x1: number; x2: number; y: number; hgt: number; u: number; col?: string}> = ({x1, x2, y, hgt, u, col = INK2}) => <path d={`M${x1},${y} Q${(x1 + x2) / 2},${y - hgt} ${x2},${y}`} stroke={col} strokeWidth={8} fill="none" strokeDasharray="1400" strokeDashoffset={1400 * (1 - u)} strokeLinecap="round" />;
const Ship: React.FC<{x: number; y: number; f: number}> = ({x, y, f}) => <g transform={`translate(${x},${y + Math.sin(f * 0.1) * 5}) rotate(${Math.sin(f * 0.08) * 4})`}><path d="M-70,0 H70 L50,34 H-50 Z" fill="#8a5a2b" stroke={INK2} strokeWidth={5} /><rect x={-36} y={-36} width={72} height={36} fill="#f7f1e3" stroke={INK2} strokeWidth={4} /><rect x={-8} y={-74} width={16} height={40} fill="#c1121f" stroke={INK2} strokeWidth={4} />{[0, 1, 2].map((i) => <circle key={i} cx={10 + i * 18} cy={-90 - i * 16 - ((f * 0.6) % 16)} r={10 + i * 4} fill="#bbb" opacity={0.5 - i * 0.12} />)}</g>;

const CutScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start, d = s.end - s.start, p = s.p, u = k / Math.max(1, d);
  const cam = `scale(${1.02 + 0.07 * u}) translate(${-24 * u}px,0)`;
  let body: any = null;
  const img = p.img;
  if (img === 'vitel') {
    const lu = eOut((k - 40) / 80);
    body = <><svg style={{position: 'absolute', inset: 0, transform: cam}} width={W} height={H}>
      <g transform={`translate(560,520) scale(${back(k / 20)})`}><ellipse rx={300} ry={110} fill="#fffaf0" stroke={INK2} strokeWidth={8} /><ellipse rx={240} ry={80} fill="none" stroke="#7aa6c2" strokeWidth={5} />{Array.from({length: 6}, (_, i) => <g key={i} transform={`translate(${-160 + i * 64},${-6 + (i % 2) * 10}) rotate(${-10 + i * 4})`}><ellipse rx={58} ry={34} fill="#d9a48a" stroke={INK2} strokeWidth={4} /><ellipse rx={40} ry={20} fill="#f2e6cc" opacity={0.9} /></g>)}<path d="M-200,-20 Q-100,40 0,-10 T200,0" stroke="#f2e6cc" strokeWidth={26} fill="none" strokeLinecap="round" opacity={0.95} />{[-120, -30, 60, 150].map((x, i) => <circle key={i} cx={x} cy={-14 + (i % 2) * 8} r={8} fill="#4f7a3a" stroke={INK2} strokeWidth={2} />)}</g>
      <g transform="translate(260,330) rotate(-8)"><rect x={-60} y={-40} width={120} height={80} rx={10} fill="#1d6fa3" stroke={INK2} strokeWidth={5} /><text y={10} textAnchor="middle" fontFamily="Lilita" fontSize={30} fill="#fff">ATÚN</text></g>
      <Arc x1={1060} x2={1560} y={430} hgt={260} u={lu} />
      <g transform="translate(1060,500)"><circle r={16} fill="#c1121f" /><text y={70} textAnchor="middle" fontFamily="Lilita" fontSize={40} fill={INK2}>PIAMONTE</text></g>
      <g transform="translate(1560,500)" opacity={lu}><circle r={16} fill="#1d6fa3" /><text y={70} textAnchor="middle" fontFamily="Lilita" fontSize={40} fill={INK2}>RÍO DE LA PLATA</text></g>
      <Ship x={lerp(1060, 1560, lu)} y={430 - Math.sin(lu * Math.PI) * 130} f={f} />
      <g opacity={eOut((k - 20) / 20)}><FlagPole c="IT" x={980} y={640} w={130} f={f} /></g><g opacity={lu}><FlagPole c="AR" x={1640} y={640} w={130} f={f} /></g>
    </svg><Big x={560} y={200} k={k} t0={20} size={96} color="#ffd166">VITEL TONÉ</Big><Peek c="AR" f={f} k={k} x={1250} acc={['apron']} /></>;
  } else if (img === 'uruguay') {
    const cross = eOut((k - 50) / 24); const stamp = k > 90;
    body = <><svg style={{position: 'absolute', inset: 0, transform: cam}} width={W} height={H}>
      <g transform={`translate(620,500) rotate(-3) scale(${back(k / 20)})`}><rect x={-260} y={-300} width={520} height={560} rx={20} fill="#fffaf0" stroke={INK2} strokeWidth={8} /><rect x={-260} y={-300} width={520} height={130} fill="#0038a8" /><text y={-215} textAnchor="middle" fontFamily="Lilita" fontSize={70} fill="#fff">DICIEMBRE</text><text y={60} textAnchor="middle" fontFamily="Lilita" fontSize={240} fill={INK2}>25</text><text y={180} textAnchor="middle" fontFamily="Lilita" fontSize={64} fill="#c1121f">NAVIDAD</text><line x1={-170} y1={160} x2={170} y2={160} stroke={INK2} strokeWidth={12} strokeDasharray="340" strokeDashoffset={340 * (1 - cross)} />{[-170, -60, 60, 170].map((x) => <circle key={x} cx={x} cy={-305} r={14} fill={INK2} />)}</g>
      {stamp && <g transform={`translate(1260,430) rotate(-10) scale(${back((k - 90) / 10) * 1})`}><rect x={-330} y={-90} width={660} height={180} rx={20} fill="none" stroke="#2a9d5c" strokeWidth={12} /><text y={-10} textAnchor="middle" fontFamily="Lilita" fontSize={66} fill="#2a9d5c">DÍA DE LA</text><text y={64} textAnchor="middle" fontFamily="Lilita" fontSize={66} fill="#2a9d5c">FAMILIA</text></g>}
      <g opacity={eOut((k - 30) / 20)}><FlagPole c="UY" x={1100} y={640} w={150} f={f} /></g>
    </svg><Big x={1260} y={180} k={k} t0={120} size={80} color="#ffd166">DESDE 1919</Big><Peek c="UY" f={f} k={k} x={1700} /></>;
  } else if (img === 'posadas') {
    const night = Math.min(9, Math.floor(clamp((k - 20) / Math.max(60, d * 0.6)) * 9) + 1);
    const sw = Math.sin(f * 0.09) * 14;
    body = <><svg style={{position: 'absolute', inset: 0, transform: cam}} width={W} height={H}>
      <path d="M0,140 Q960,240 1920,140" stroke={INK2} strokeWidth={5} fill="none" />{Array.from({length: 16}, (_, i) => <path key={i} d={`M${i * 124},${150 + Math.sin((i / 15) * Math.PI) * 90} l40,0 l-20,40 Z`} fill={['#e63946', '#ffd166', '#06d6a0', '#118ab2', '#ff70a6'][i % 5]} stroke={INK2} strokeWidth={3} />)}
      {Array.from({length: 9}, (_, i) => { const on = i < night; return <g key={i} transform={`translate(${200 + i * 95},740)`}><rect x={-20} y={-90} width={40} height={90} fill="#fffaf0" stroke={INK2} strokeWidth={4} />{on && <><ellipse cy={-110} rx={13} ry={22 + Math.sin(f * 0.3 + i) * 3} fill="#ffb703" /><circle cy={-110} r={34} fill="#ffd166" opacity={0.25} /></>}<text y={50} textAnchor="middle" fontFamily="Lilita" fontSize={34} fill={INK2}>{16 + i}</text></g>; })}
      <g transform={`translate(1300,250) rotate(${sw})`}><line x1={0} y1={-120} x2={0} y2={60} stroke={INK2} strokeWidth={5} /><g transform="translate(0,170)">{Array.from({length: 7}, (_, i) => { const a = (i / 7) * Math.PI * 2 - Math.PI / 2; return <path key={i} d={`M${Math.cos(a - 0.2) * 70},${Math.sin(a - 0.2) * 70} L${Math.cos(a) * 190},${Math.sin(a) * 190} L${Math.cos(a + 0.2) * 70},${Math.sin(a + 0.2) * 70} Z`} fill={['#e63946', '#ffd166', '#06d6a0', '#118ab2', '#ff70a6', '#ff9f1c', '#9b5de5'][i]} stroke={INK2} strokeWidth={5} />; })}<circle r={90} fill="#ffd166" stroke={INK2} strokeWidth={6} /></g></g>
      <g transform="translate(1150,800)"><path d="M-90,-120 Q-110,0 -60,40 H60 Q110,0 90,-120 Z" fill="#b5523b" stroke={INK2} strokeWidth={6} /><text y={-20} textAnchor="middle" fontFamily="Lilita" fontSize={36} fill="#fff">PONCHE</text>{[0, 1, 2].map((i) => <path key={i} d={`M${-30 + i * 30},-140 q-12,-26 0,-52`} stroke="#8a7a6a" strokeWidth={6} fill="none" opacity={0.35 + 0.3 * Math.sin(f * 0.1 + i)} />)}</g>
    </svg><Big x={620} y={470} k={k} t0={20} size={110} color="#ffd166">{`NOCHE ${night}/9`}</Big><Peek c="MX" f={f} k={k} x={1740} /></>;
  } else if (img === 'pandulce') {
    const lu = eOut((k - 50) / 90);
    body = <><svg style={{position: 'absolute', inset: 0, transform: cam}} width={W} height={H}>
      <g transform={`translate(420,600) scale(${back(k / 24) * 0.9})`}><path d="M-200,60 V-80 Q-200,-300 0,-300 Q200,-300 200,-80 V60 Z" fill="#e0a85c" stroke={INK2} strokeWidth={8} /><path d="M-200,-80 Q-200,-300 0,-300 Q200,-300 200,-80 Q0,-130 -200,-80 Z" fill="#8a4b1c" stroke={INK2} strokeWidth={7} />{Array.from({length: 14}, (_, i) => <circle key={i} cx={-150 + (i % 5) * 75} cy={-30 + Math.floor(i / 5) * 40} r={12} fill={i % 3 ? '#5a2e16' : '#e76f51'} stroke={INK2} strokeWidth={2} />)}<rect x={-210} y={50} width={420} height={40} rx={10} fill="#f2e6cc" stroke={INK2} strokeWidth={6} /><text y={150} textAnchor="middle" fontFamily="Lilita" fontSize={52} fill={INK2}>MILÁN</text></g>
      <Arc x1={700} x2={1250} y={520} hgt={280} u={lu} />
      <Ship x={lerp(700, 1250, lu)} y={520 - Math.sin(lu * Math.PI) * 140} f={f} />
      <g transform={`translate(1450,640) scale(${back((k - 120) / 20) * 0.8})`}><path d="M-200,-40 Q-200,-200 0,-210 Q200,-200 200,-40 V40 H-200 Z" fill="#d89a4e" stroke={INK2} strokeWidth={8} /><path d="M-160,-150 Q0,-60 160,-150" stroke="#fff" strokeWidth={16} fill="none" />{Array.from({length: 10}, (_, i) => <circle key={i} cx={-140 + (i % 5) * 70} cy={-80 + Math.floor(i / 5) * 60} r={13} fill={['#e63946', '#2a9d5c', '#ffd166'][i % 3]} stroke={INK2} strokeWidth={2} />)}<text y={140} textAnchor="middle" fontFamily="Lilita" fontSize={56} fill={INK2}>BUENOS AIRES</text></g>
      <g transform="translate(1760,240)"><rect x={-24} y={-150} width={48} height={260} rx={24} fill="#fffaf0" stroke={INK2} strokeWidth={6} /><rect x={-12} y={-140 + 230 * (1 - eOut((k - 60) / 60) * 0.85)} width={24} height={230 * eOut((k - 60) / 60) * 0.85} fill="#e63946" /><circle cy={130} r={40} fill="#e63946" stroke={INK2} strokeWidth={6} /><text x={-50} y={-60} textAnchor="end" fontFamily="Lilita" fontSize={48} fill="#e63946" opacity={eOut((k - 100) / 20)}>35 °C</text></g>
    </svg><Big x={900} y={170} k={k} t0={30} size={82} color="#ffd166">PANETTONE → PAN DULCE</Big><Peek c="IT" f={f} k={k} x={1700} e="smug" /></>;
  } else if (img === 'kfc') {
    body = <><svg style={{position: 'absolute', inset: 0, transform: cam}} width={W} height={H}>
      <rect y={760} width={W} height={320} fill="#d8c9a6" />
      <g transform="translate(1250,760)"><rect x={-260} y={-460} width={520} height={460} fill="#f7f1e3" stroke={INK2} strokeWidth={8} />{Array.from({length: 8}, (_, i) => <rect key={i} x={-260 + i * 65} y={-460} width={33} height={110} fill="#c1121f" />)}<rect x={-260} y={-350} width={520} height={10} fill={INK2} /><text y={-270} textAnchor="middle" fontFamily="Lilita" fontSize={58} fill="#c1121f">POLLO FRITO</text><rect x={-90} y={-200} width={180} height={200} fill="#8a6a4a" stroke={INK2} strokeWidth={6} /></g>
      {Array.from({length: 9}, (_, i) => <g key={i} transform={`translate(${880 - i * 95},${700 + Math.abs(Math.sin(f * 0.12 + i)) * -8})`}><circle r={40} fill="#fff" stroke={INK2} strokeWidth={5} /><circle r={15} fill="#BC002D" /><circle cx={-12} cy={-6} r={4} fill={INK2} /><circle cx={12} cy={-6} r={4} fill={INK2} /></g>)}
      <g transform={`translate(360,380) rotate(${Math.sin(f * 0.06) * 4})`}><path d="M-110,-110 H110 L90,130 H-90 Z" fill="#fffaf0" stroke={INK2} strokeWidth={8} />{[-80, -40, 0, 40, 80].map((x, i) => <path key={i} d={`M${x - 14},-110 L${x * 0.82 - 12},130 H${x * 0.82 + 12} L${x + 14},-110 Z`} fill="#c1121f" opacity={i % 2 ? 0 : 1} />)}{[-60, 0, 60].map((x) => <ellipse key={x} cx={x} cy={-130} rx={50} ry={36} fill="#c8742c" stroke={INK2} strokeWidth={5} />)}</g>
      <g transform="translate(360,620)"><rect x={-150} y={-36} width={300} height={72} rx={12} fill="#fffaf0" stroke={INK2} strokeWidth={5} /><text y={14} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={34} fill="#c1121f">PEDIDO: OCTUBRE</text></g>
    </svg><Big x={1260} y={170} k={k} t0={110} size={96} color="#ffd166">DESDE 1974</Big><Peek c="JP" f={f} k={k} x={1740} /></>;
  } else if (img === 'velitas') {
    body = <><svg style={{position: 'absolute', inset: 0, transform: cam}} width={W} height={H}>
      <rect width={W} height={H} fill="#1a1a3a" opacity={0.85} />
      {Array.from({length: 5}, (_, i) => <g key={i} transform={`translate(${i * 400 + 100},560)`}><rect x={-150} y={-330} width={300} height={330} fill={['#f4a261', '#e9c46a', '#2a9d8f', '#e76f51', '#8ecae6'][i]} stroke={INK2} strokeWidth={6} /><rect x={-60} y={-160} width={120} height={160} fill="#6b4423" stroke={INK2} strokeWidth={5} /><rect x={-120} y={-290} width={80} height={80} fill="#ffd27a" stroke={INK2} strokeWidth={4} /><rect x={40} y={-290} width={80} height={80} fill="#ffd27a" stroke={INK2} strokeWidth={4} /><path d="M-170,-330 L0,-400 L170,-330 Z" fill="#b5523b" stroke={INK2} strokeWidth={5} /></g>)}
      <rect y={560} width={W} height={520} fill="#6b6b7a" />
      {Array.from({length: 26}, (_, i) => { const on = k > 20 + i * 6; const x = 60 + i * 72; const y = 640 + (i % 3) * 60; return <g key={i} transform={`translate(${x},${y})`}><rect x={-26} y={-70} width={52} height={70} rx={8} fill={['#e63946', '#ffd166', '#06d6a0', '#ffffff'][i % 4]} stroke={INK2} strokeWidth={3} opacity={0.9} /><rect x={-5} y={-100} width={10} height={36} fill="#fffaf0" />{on && <><ellipse cy={-112} rx={8} ry={15 + Math.sin(f * 0.35 + i) * 2} fill="#ffb703" /><circle cy={-100} r={50} fill="#ffd166" opacity={0.18} /></>}</g>; })}
    </svg><Big x={960} y={200} k={k} t0={20} size={110} color="#ffd166">7 DE DICIEMBRE</Big><Peek c="CO" f={f} k={k} x={1760} /></>;
  } else if (img === 'chocolatada') {
    const sw = Math.abs(Math.sin(f * 0.1));
    body = <><svg style={{position: 'absolute', inset: 0, transform: cam}} width={W} height={H}>
      <circle cx={1500} cy={220} r={110} fill="#f4c542" stroke={INK2} strokeWidth={6} />{Array.from({length: 12}, (_, i) => { const a = (i / 12) * Math.PI * 2 + f * 0.01; return <line key={i} x1={1500 + Math.cos(a) * 140} y1={220 + Math.sin(a) * 140} x2={1500 + Math.cos(a) * 190} y2={220 + Math.sin(a) * 190} stroke="#f4c542" strokeWidth={10} strokeLinecap="round" />; })}
      <g transform={`translate(600,620) scale(${back(k / 20)})`}><path d="M-230,-180 H230 V120 Q230,200 150,200 H-150 Q-230,200 -230,120 Z" fill="#8d99ae" stroke={INK2} strokeWidth={8} /><ellipse cy={-180} rx={230} ry={50} fill="#5a2e16" stroke={INK2} strokeWidth={7} /><path d="M-230,-80 h-60 M230,-80 h60" stroke={INK2} strokeWidth={14} strokeLinecap="round" />{Array.from({length: 5}, (_, i) => <path key={i} d={`M${-120 + i * 60},-240 q-20,-40 0,-80 q20,-40 0,-80`} stroke="#bfb2a3" strokeWidth={9} fill="none" opacity={0.3 + 0.3 * Math.sin(f * 0.1 + i)} />)}<text y={60} textAnchor="middle" fontFamily="Lilita" fontSize={58} fill="#fff">CHOCOLATE</text></g>
      <g transform="translate(1150,700) scale(0.65)"><path d="M-200,60 V-80 Q-200,-300 0,-300 Q200,-300 200,-80 V60 Z" fill="#e0a85c" stroke={INK2} strokeWidth={9} /><path d="M-200,-80 Q-200,-300 0,-300 Q200,-300 200,-80 Q0,-130 -200,-80 Z" fill="#8a4b1c" stroke={INK2} strokeWidth={8} /><text y={140} textAnchor="middle" fontFamily="Lilita" fontSize={80} fill={INK2}>PANETÓN</text></g>
      {Array.from({length: 6}, (_, i) => <path key={i} d={`M${1690 + (i % 3) * 30},${560 + Math.floor(i / 3) * 40 + ((f * 2 + i * 20) % 60)} q-8,14 0,22 q8,-8 0,-22`} fill="#74c0fc" opacity={sw} />)}
    </svg><Big x={1500} y={420} k={k} t0={40} size={96} color="#ffd166">☀ 30 °C ☀</Big><Peek c="PE" f={f} k={k} x={1740} e="happy" /></>;
  } else if (img === 'gordo') {
    const rot = f * 4;
    body = <><svg style={{position: 'absolute', inset: 0, transform: cam}} width={W} height={H}>
      <g transform="translate(560,520)"><circle r={260} fill="#e0b33c" stroke={INK2} strokeWidth={10} opacity={0.2} /><g transform={`rotate(${rot})`}><circle r={230} fill="none" stroke="#c9a227" strokeWidth={22} />{Array.from({length: 12}, (_, i) => <line key={i} x1={0} y1={0} x2={Math.cos(i * 0.52) * 230} y2={Math.sin(i * 0.52) * 230} stroke="#c9a227" strokeWidth={10} />)}</g>{Array.from({length: 16}, (_, i) => <circle key={i} cx={Math.cos(i * 1.7 + f * 0.08) * (60 + (i % 4) * 35)} cy={Math.sin(i * 1.3 + f * 0.1) * (60 + (i % 3) * 40)} r={22} fill="#fffaf0" stroke={INK2} strokeWidth={3} />)}<rect x={-30} y={240} width={60} height={160} fill={INK2} /><rect x={-170} y={390} width={340} height={30} fill={INK2} /></g>
      <g transform={`translate(1300,520) rotate(4) scale(${back((k - 40) / 16)})`}><rect x={-330} y={-170} width={660} height={340} rx={14} fill="#f6f0dc" stroke={INK2} strokeWidth={8} /><rect x={-330} y={-170} width={660} height={80} fill="#c1121f" /><text y={-115} textAnchor="middle" fontFamily="Lilita" fontSize={48} fill="#fff">LOTERÍA DE NAVIDAD</text><text y={10} textAnchor="middle" fontFamily="Lilita" fontSize={110} fill={INK2} letterSpacing={8}>{String(Math.floor(hash(Math.floor(k / 8)) * 99999)).padStart(5, '0')}</text><text y={110} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={40} fill={INK2}>SORTEO · 22 DE DICIEMBRE</text></g>
      <g opacity={eOut((k - 20) / 20)}><FlagPole c="ES" x={1620} y={160} w={130} f={f} /></g>
    </svg><Big x={1300} y={170} k={k} t0={70} size={100} color="#ffd166">¡EL GORDO!</Big><Big x={560} y={150} k={k} t0={110} size={70} color="#f6e7c1">DESDE 1812</Big><Peek c="ES" f={f} k={k} x={1760} e="laugh" /></>;
  } else if (img === 'cristo') {
    const up = eOut(k / 70);
    body = <><svg style={{position: 'absolute', inset: 0, transform: cam}} width={W} height={H}>
      <path d="M0,760 L300,380 L460,520 L700,240 L960,470 L1180,300 L1420,520 L1640,350 L1920,600 V1080 H0 Z" fill="#a7b4c9" stroke={INK2} strokeWidth={7} strokeLinejoin="round" />
      <path d="M640,300 L700,240 L760,300 L730,290 L700,310 L670,290 Z M1120,360 L1180,300 L1240,360 L1200,350 L1180,370 L1160,350 Z" fill="#fffaf0" />
      <path d="M0,820 Q960,740 1920,820 V1080 H0 Z" fill="#d8c9a6" stroke={INK2} strokeWidth={6} />
      <g transform={`translate(960,${880 + (1 - up) * 300})`}><Cristo s={1.6} /></g>
      <g opacity={eOut((k - 40) / 20)}><FlagPole c="CL" x={560} y={520} w={140} f={f} /></g><g opacity={eOut((k - 50) / 20)}><FlagPole c="AR" x={1260} y={520} w={140} f={f} /></g>
      <g transform="translate(1600,300)" opacity={eOut((k - 90) / 20)}><rect x={-150} y={-50} width={300} height={100} rx={16} fill="#fffaf0" stroke={INK2} strokeWidth={6} /><text y={20} textAnchor="middle" fontFamily="Lilita" fontSize={60} fill={INK2}>3.832 m</text></g>
    </svg><Big x={330} y={200} k={k} t0={60} size={100} color="#ffd166">13·III·1904</Big><Peek c="CL" f={f} k={k} x={300} acc={['scarf', 'beanie']} /></>;
  } else if (img === 'cola') {
    const items: [string, string][] = [['AGUARDIENTE', '#d9d0c1'], ['LECHE', '#ffffff'], ['CAFÉ', '#6b4423'], ['AZÚCAR', '#f6f0dc'], ['CANELA', '#b5651d']];
    body = <><svg style={{position: 'absolute', inset: 0, transform: cam}} width={W} height={H}>
      <g transform={`translate(600,560) rotate(${Math.sin(f * 0.05) * 3}) scale(${back(k / 20)})`}><rect x={-90} y={-220} width={180} height={380} rx={40} fill="#c9a27a" stroke={INK2} strokeWidth={8} /><rect x={-40} y={-330} width={80} height={120} fill="#c9a27a" stroke={INK2} strokeWidth={7} /><rect x={-48} y={-360} width={96} height={40} rx={8} fill="#5a3a1e" stroke={INK2} strokeWidth={5} /><rect x={-90} y={-80} width={180} height={140} fill="#fff7e0" stroke={INK2} strokeWidth={5} /><text y={-20} textAnchor="middle" fontFamily="Lilita" fontSize={36} fill={INK2}>COLA</text><text y={30} textAnchor="middle" fontFamily="Lilita" fontSize={36} fill={INK2}>DE MONO</text></g>
      {items.map(([t, col], i) => { const kk = k - 30 - i * 18; const sc = back(kk / 12); return <g key={t} transform={`translate(${1060 + (i % 2) * 360},${250 + i * 120}) scale(${sc})`}><circle r={44} fill={col} stroke={INK2} strokeWidth={5} /><text x={70} y={16} fontFamily="Lilita" fontSize={50} fill={INK2}>+ {t}</text></g>; })}
      <g transform="translate(330,880) scale(0.8)"><PanTray f={f} /></g>
    </svg><Big x={1300} y={120} k={k} t0={20} size={84} color="#ffd166">TRAGO NAVIDEÑO</Big><Peek c="CL" f={f} k={k} x={1800} acc={['scarf']} /></>;
  } else if (img === 'frontera') {
    const lu = eOut((k - 20) / Math.max(60, d * 0.55));
    const km = Math.round(5308 * lu);
    const pts = Array.from({length: 40}, (_, i) => [900 + Math.sin(i * 0.9) * 26 + Math.sin(i * 2.3) * 14 - i * 2, 90 + i * 22]);
    const n = Math.max(2, Math.round(pts.length * lu));
    const pod: [string, string, number, string][] = [['1.º', 'CANADÁ–EE. UU.', 260, '#e0b33c'], ['2.º', '', 200, '#c0c6cf'], ['3.º', 'ARGENTINA–CHILE', 150, '#cd7f32']];
    body = <><svg style={{position: 'absolute', inset: 0, transform: cam}} width={W} height={H}>
      <path d={`M${pts.map((p) => p.join(',')).join(' L')} L${pts[39][0] + 200},${pts[39][1]} L1100,60 Z`} fill="#8ecae6" opacity={0.25} />
      <path d={`M${pts.slice(0, n).map((p) => p.join(',')).join(' L')}`} stroke="#c1121f" strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="26 14" />
      <text x={760} y={500} textAnchor="end" fontFamily="Lilita" fontSize={46} fill={INK2}>CHILE</text><text x={980} y={500} fontFamily="Lilita" fontSize={46} fill={INK2}>ARGENTINA</text>
      <g opacity={eOut((k - d * 0.55) / 30)} transform="translate(1300,800)">{pod.map(([t, nm, h, col], i) => { const x = [0, -220, 220][i]; return <g key={i} transform={`translate(${x},0)`}><rect x={-100} y={-h} width={200} height={h} fill={col} stroke={INK2} strokeWidth={6} /><text y={-h / 2 + 18} textAnchor="middle" fontFamily="Lilita" fontSize={52} fill="#fff" stroke={INK2} strokeWidth={3} paintOrder="stroke">{t}</text><text y={-h - 18} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={i === 2 ? 30 : 24} fill={i === 2 ? '#c1121f' : INK2}>{nm}</text></g>; })}</g>
    </svg><Big x={1420} y={190} k={k} t0={10} size={120} color="#ffd166">{fmtN(km)} km</Big><Peek c="CL" f={f} k={k} x={300} acc={['scarf']} /><Peek c="AR" f={f} k={k} x={1780} acc={['apron']} /></>;
  }
  return <CutFrame k={k} label={p.label} year={p.year} src={p.src || ''}>{body}</CutFrame>;
};

const QuestionScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start;
  return <AbsoluteFill style={{overflow: 'hidden', background: 'radial-gradient(ellipse at 50% 40%, #1f4e79, #0b1a33)'}}>
    <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>{Array.from({length: 6}, (_, i) => { const per = 90 + i * 15; const ph = ((f + i * 29) % per) / per; return <Firework key={i} x={200 + i * 300} y={140 + (i % 2) * 80} ph={ph * 1.25} col={FWC[i % FWC.length]} r={100} />; })}</svg>
    <div style={{position: 'absolute', left: 0, right: 0, top: 200, textAlign: 'center', transform: `scale(${back(k / 12)})`, fontFamily: 'Lilita', fontSize: 110, lineHeight: 1.08, color: '#ffd166', WebkitTextStroke: '4px #1b1430', textShadow: '0 8px 0 #1b1430'}}>¿Y TÚ CON QUIÉN<br />PASARÍAS LA NAVIDAD?</div>
    {['AR', 'CL', 'BR', 'UY', 'MX', 'ES', 'CO', 'PE'].map((c, i) => <Char key={c} a={{c, x: 250 + i * 203, y: 860 + (i % 2) * 24 + (1 - eOut((k - i * 3) / 16)) * 300, r: 80, e: 'laugh', look: i < 4 ? 1 : -1}} f={f + i * 13} ex={{acc: ACC[c]}} />)}
  </AbsoluteFill>;
};

const Scene: React.FC<{s: any; f: number}> = ({s, f}) => {
  if (s.type === 'room') return <Room s={s} f={f} />;
  if (s.type === 'ext') return <Ext s={s} f={f} />;
  if (s.type === 'titlecard') return <TitleCard s={s} f={f} />;
  if (s.type === 'msgs') return <Msgs s={s} f={f} />;
  if (s.type === 'andes') return <Andes s={s} f={f} />;
  if (s.type === 'gate') return <Gate s={s} f={f} />;
  if (s.type === 'sky') return <Sky s={s} f={f} />;
  if (s.type === 'cut') return <CutScene s={s} f={f} />;
  if (s.type === 'question') return <QuestionScene s={s} f={f} />;
  return null;
};
const sameSet = (a: any, b: any) => (a.type === 'room' && b.type === 'room') || (a.type === 'andes' && b.type === 'andes');

export const XmasARG: React.FC = () => {
  const f = useCurrentFrame();
  let i = SCENES.findIndex((s) => s.start <= f && f < s.end);
  if (i < 0) i = SCENES.length - 1;
  const s = SCENES[i];
  const prev = i > 0 ? SCENES[i - 1] : null;
  const kk = f - s.start;
  const xf = prev && kk < XF && !sameSet(prev, s);
  const u = xf ? eIO(kk / XF) : 1;
  return <AbsoluteFill style={{background: '#1b2a4a'}}>
    {xf && prev && <AbsoluteFill style={{transform: `scale(${1 + u * 0.06})`, filter: `blur(${u * 6}px)`}}><Scene s={prev} f={f} /></AbsoluteFill>}
    <AbsoluteFill style={{opacity: u, transform: xf ? `scale(${1.06 - u * 0.06})` : undefined}}><Scene s={s} f={f} /></AbsoluteFill>
    {(s.type === 'room' || s.type === 'ext' || s.type === 'andes' || s.type === 'sky' || s.type === 'gate') && <Narration f={f} />}
    {s.type === 'cut' && <Narration f={f} bottom={122} />}
    {s.type === 'room' && <Shout f={f} />}
    <CTA f={f} />
  </AbsoluteFill>;
};
