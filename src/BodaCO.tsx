// "Nadie fue a la boda de Colombia... excepto UN país" - countryballs, 1080p60
import React from 'react';
import {AbsoluteFill, staticFile, useCurrentFrame, delayRender, continueRender} from 'remotion';
import {geoMercator, geoPath} from 'd3-geo';
import {feature} from 'topojson-client';
import world from 'world-atlas/countries-110m.json';
import {Ball, Expr, FlagDot, Flag, INK} from './BodaChars';
import {TL, W, H, clamp, eOut, eIO, back, lerp, hash, NAME, CROWD, ACC, LINES, SCENES, lineAt, amp, optAt, linesIn, Char, Bubble, Narration, Shout, CTA, sty, Rain, Confetti, Petals, Cafe} from './BodaCore';
import {Church, HUD, Bouquet} from './BodaChurch';

const fh = delayRender('boda-fonts');
Promise.all([
  new FontFace('Lilita', `url(${staticFile('lilita.woff2')})`).load(),
  new FontFace('Fredoka', `url(${staticFile('fredoka700.woff2')})`, {weight: '700'}).load(),
  new FontFace('Fredoka', `url(${staticFile('fredoka600.woff2')})`, {weight: '600'}).load(),
]).then((fs) => { fs.forEach((f) => document.fonts.add(f)); continueRender(fh); }).catch(() => continueRender(fh));

export const BODA_FRAMES = TL.total as number;
const XF = 14;
const COUNTRIES: any[] = (feature(world as any, (world as any).objects.countries) as any).features;
const byId = (id: string) => COUNTRIES.find((c) => c.id === id);

// ---------------------------------------------------------------- Cartagena exterior (day / downpour)
const House: React.FC<{x: number; w: number; h: number; col: string; f: number; i: number; wet: number}> = ({x, w, h, col, f, i, wet}) => <g transform={`translate(${x},0)`}>
  <rect x={0} y={-h} width={w} height={h} fill={col} stroke={INK} strokeWidth={5} />
  <rect x={-8} y={-h - 18} width={w + 16} height={22} fill="#b5603a" stroke={INK} strokeWidth={4} />
  {Array.from({length: Math.max(1, Math.floor(w / 110))}, (_, j) => <g key={j} transform={`translate(${30 + j * 110},${-h + 50})`}>
    <rect width={60} height={90} rx={30} fill={wet ? '#3a4560' : '#4f2b16'} stroke={INK} strokeWidth={4} />
    <rect x={-14} y={86} width={88} height={14} fill="#6b3d1f" stroke={INK} strokeWidth={3} />{[0, 1, 2, 3, 4].map((b) => <line key={b} x1={-8 + b * 19} y1={100} x2={-8 + b * 19} y2={130} stroke="#6b3d1f" strokeWidth={5} />)}<rect x={-14} y={128} width={88} height={8} fill="#6b3d1f" />
    {Array.from({length: 7}, (_, k) => <circle key={k} cx={-10 + k * 14} cy={88 + Math.sin(k + i) * 6} r={10} fill={k % 2 ? '#e0218a' : '#ff5fa2'} stroke={INK} strokeWidth={1.5} />)}
  </g>)}
  <rect x={w / 2 - 34} y={-120} width={68} height={120} rx={8} fill="#6b3d1f" stroke={INK} strokeWidth={4} />
</g>;
const ChurchFacade: React.FC<{f: number; wet: number; bell: number}> = ({f, wet, bell}) => <g>
  <rect x={-220} y={-430} width={440} height={430} fill={wet ? '#c9a85a' : '#f2c14e'} stroke={INK} strokeWidth={6} />
  <path d="M-240,-430 L0,-560 L240,-430 Z" fill={wet ? '#c9a85a' : '#f2c14e'} stroke={INK} strokeWidth={6} />
  <rect x={160} y={-760} width={130} height={760} fill={wet ? '#c9a85a' : '#f2c14e'} stroke={INK} strokeWidth={6} />
  <path d="M150,-760 Q225,-880 300,-760 Z" fill="#b5603a" stroke={INK} strokeWidth={5} />
  <rect x={190} y={-720} width={70} height={110} rx={35} fill="#3e2312" stroke={INK} strokeWidth={4} />
  <g transform={`translate(225,-690) rotate(${Math.sin(f * 0.18) * 24 * bell})`}><path d="M-24,0 Q-26,-40 0,-44 Q26,-40 24,0 Z" fill="#d4a017" stroke={INK} strokeWidth={4} /><circle cy={6} r={7} fill="#8a6a1e" /></g>
  <path d="M-80,0 V-190 Q-80,-280 0,-280 Q80,-280 80,-190 V0 Z" fill="#6b3d1f" stroke={INK} strokeWidth={6} />
  <circle cx={0} cy={-370} r={44} fill="#FCD116" stroke={INK} strokeWidth={5} /><path d="M-44,-370 H44 M0,-414 V-326" stroke={INK} strokeWidth={4} />
  <path d="M-0,-560 V-610 M-18,-592 H18" stroke={INK} strokeWidth={8} strokeLinecap="round" />
</g>;
const Ext: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start, d = s.end - s.start, rain = s.p.tod === 'rain' ? 1 : 0;
  const z = 1 + 0.16 * eIO(k / Math.max(1, d));
  const flash = rain && (k % 200 < 5 || (k % 200 > 9 && k % 200 < 13)) ? 1 : 0;
  const sky1 = rain ? '#2c3550' : '#3a9bdc', sky2 = rain ? '#5a6585' : '#bfe8ff';
  const cols = ['#f4a261', '#e9c46a', '#2a9d8f', '#e76f51', '#90be6d', '#f28482', '#4cc9f0', '#f9c74f'];
  return <AbsoluteFill style={{overflow: 'hidden', background: sky1}}>
    <div style={{position: 'absolute', inset: 0, transform: `scale(${z})`, transformOrigin: '50% 70%'}}>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs><linearGradient id="exsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={sky1} /><stop offset="1" stopColor={sky2} /></linearGradient></defs>
        <rect width={W} height={H} fill="url(#exsky)" />
        {!rain && <g><circle cx={1600} cy={170} r={80} fill="#fff4b0" /><circle cx={1600} cy={170} r={120 + 6 * Math.sin(f * 0.08)} fill="#fff4b0" opacity={0.3} /></g>}
        {Array.from({length: 5}, (_, i) => { const x = ((i * 470 + f * (rain ? 1.2 : 0.4)) % 2400) - 300; return <g key={i} transform={`translate(${x},${110 + (i % 3) * 60})`} opacity={rain ? 0.95 : 0.9}><ellipse rx={130} ry={40} fill={rain ? '#46506d' : '#fff'} /><ellipse cx={70} cy={-24} rx={80} ry={44} fill={rain ? '#46506d' : '#fff'} /><ellipse cx={-60} cy={-14} rx={70} ry={34} fill={rain ? '#46506d' : '#fff'} /></g>; })}
        <rect y={520} width={W} height={90} fill={rain ? '#3d5a73' : '#2b8cc4'} />
        {Array.from({length: 10}, (_, i) => <path key={i} d={`M${((i * 230 + f * 1.5) % 2100) - 100},560 q25,-14 50,0 t50,0`} stroke="#fff" strokeWidth={4} fill="none" opacity={0.6} />)}
        {/* city wall with a garita */}
        <rect y={600} width={W} height={120} fill={rain ? '#8a7f6a' : '#c9b68a'} stroke={INK} strokeWidth={5} />
        {Array.from({length: 24}, (_, i) => <rect key={i} x={i * 84} y={584} width={50} height={22} fill={rain ? '#8a7f6a' : '#c9b68a'} stroke={INK} strokeWidth={4} />)}
        <g transform="translate(260,600)"><rect x={-34} y={-90} width={68} height={90} fill={rain ? '#9a8f7a' : '#d9c69a'} stroke={INK} strokeWidth={5} /><path d="M-44,-90 Q0,-150 44,-90 Z" fill={rain ? '#9a8f7a' : '#d9c69a'} stroke={INK} strokeWidth={5} /><rect x={-10} y={-70} width={20} height={34} rx={10} fill="#3e2312" /></g>
        {/* houses + church */}
        <g transform="translate(0,1000)">
          {[[-40, 300, 330], [250, 260, 380], [500, 280, 320], [1420, 280, 360], [1690, 260, 320], [1940, 240, 390]].map(([x, w, h], i) => <House key={i} x={x} w={w} h={h} col={cols[i]} f={f} i={i} wet={rain} />)}
          <g transform="translate(1100,0)"><ChurchFacade f={f} wet={rain} bell={s.p.title ? 1 : 0} /></g>
        </g>
        {[120, 1830].map((x, i) => <g key={x} transform={`translate(${x},1010) rotate(${Math.sin(f * (rain ? 0.09 : 0.03) + i) * (rain ? 6 : 2)})`}><path d="M0,0 Q10,-200 -6,-360" stroke="#7a5230" strokeWidth={18} fill="none" />{[0, 1, 2, 3, 4, 5].map((j) => <path key={j} d={`M-6,-360 q${-110 + j * 44},${-30 + Math.abs(j - 2.5) * 22} ${-140 + j * 56},${50 + Math.abs(j - 2.5) * 18}`} stroke="#2a9d5c" strokeWidth={18} fill="none" strokeLinecap="round" />)}</g>)}
        <rect y={1000} width={W} height={80} fill={rain ? '#4a4a55' : '#b5a58a'} />
        {rain > 0 && Array.from({length: 8}, (_, i) => <ellipse key={i} cx={100 + i * 240} cy={1040} rx={70} ry={10} fill="#8fa3c8" opacity={0.5 + 0.2 * Math.sin(f * 0.2 + i)} />)}
        {rain > 0 && <Rain f={f} n={220} w={W} h={H} sp={30} slant={8} op={0.55} />}
        {!rain && Array.from({length: 6}, (_, i) => { const t = ((f * 0.6 + i * 90) % 600) / 600; return <path key={i} d={`M${200 + t * 1600},${300 + Math.sin(t * 9 + i) * 40} q12,-12 24,0 q12,-12 24,0`} stroke={INK} strokeWidth={3} fill="none" />; })}
      </svg>
    </div>
    {flash > 0 && <AbsoluteFill style={{background: 'rgba(230,236,255,.5)'}} />}
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 60%, rgba(0,0,0,0) 50%, rgba(5,5,20,.4) 100%)'}} />
    {s.p.title && <div style={{position: 'absolute', left: 0, right: 0, top: 70, display: 'flex', justifyContent: 'center', transform: `translateY(${(1 - eOut(k / 18)) * -120}px)`}}>
      <div style={{padding: '14px 40px', borderRadius: 18, background: 'rgba(255,253,246,.95)', border: `5px solid ${INK}`, fontFamily: 'Lilita', fontSize: 54, color: '#c1121f', boxShadow: '0 10px 0 rgba(0,0,0,.35)', display: 'flex', alignItems: 'center', gap: 16}}><FlagDot c="CO" s={50} />{s.p.title}<span>💍</span></div>
    </div>}
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- title card
const TitleCard: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start;
  return <AbsoluteFill style={{overflow: 'hidden'}}>
    <AbsoluteFill style={{filter: 'blur(14px) saturate(.6) brightness(.75)', transform: 'scale(1.1)'}}><Church s={SCENES[0]} f={SCENES[0].end - 2} /></AbsoluteFill>
    <svg style={{position: 'absolute', inset: 0}} width={W} height={H}><Petals f={f} n={30} w={W} h={H} /></svg>
    <div style={{position: 'absolute', left: 410, top: 320, width: 1100, padding: '40px 0 46px', borderRadius: 30, background: 'rgba(255,255,255,.22)', border: '3px solid rgba(255,255,255,.55)', backdropFilter: 'blur(6px)', boxShadow: '0 30px 80px rgba(0,0,0,.4)', textAlign: 'center', transform: `scale(${back(k / 14)})`}}>
      <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 58, color: '#fff', letterSpacing: 6, textShadow: '0 3px 0 rgba(0,0,0,.3)'}}>NADIE VINO A LA BODA...</div>
      <div style={{fontFamily: 'Lilita', fontSize: 132, lineHeight: 1.05, color: '#ffd166', WebkitTextStroke: `5px ${INK}`, textShadow: `0 10px 0 ${INK}`, transform: `scale(${back((k - 34) / 14)})`}}>EXCEPTO UNO</div>
    </div>
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- preparation montage (Medellín flowers, band, food, invitations by bird)
const TagChip: React.FC<{k: number; txt: string; col?: string}> = ({k, txt, col = '#c1121f'}) => <div style={{position: 'absolute', left: 50, top: 50, padding: '10px 26px', borderRadius: 16, background: '#fffdf6', border: `5px solid ${INK}`, fontFamily: 'Lilita', fontSize: 46, color: col, boxShadow: '0 8px 0 rgba(0,0,0,.3)', transform: `translateX(${(1 - eOut(k / 16)) * -500}px) rotate(-2deg)`}}>{txt}</div>;
const Silleta: React.FC<{f: number; seed: number; s?: number}> = ({f, seed, s = 1}) => <g transform={`scale(${s})`}>
  <rect x={-110} y={-200} width={220} height={210} rx={10} fill="#a0663a" stroke={INK} strokeWidth={6} />
  {Array.from({length: 5}, (_, r) => Array.from({length: 5}, (_, c) => { const col = ['#e63946', '#ffd166', '#ff8fab', '#ffffff', '#c77dff', '#f4a261', '#06d6a0'][(r * 5 + c + seed) % 7]; return <g key={r + '_' + c} transform={`translate(${-88 + c * 44},${-178 + r * 44}) rotate(${f * 0.3 + r * 20 + c * 30})`}>{[0, 1, 2, 3, 4].map((j) => <circle key={j} cx={Math.cos(j * 1.26) * 10} cy={Math.sin(j * 1.26) * 10} r={11} fill={col} stroke={INK} strokeWidth={2} />)}<circle r={7} fill="#ffd166" /></g>; }))}
  <text x={0} y={-80} textAnchor="middle" fontFamily="Lilita" fontSize={46} fill="#fffdf6" stroke={INK} strokeWidth={4} paintOrder="stroke">♥</text>
</g>;
const Prep: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start, d = s.end - s.start, kind = s.p.kind;
  const lastL = lineAt(f);
  const coL = lastL && lastL.spk === 'CO' && lastL.start >= s.start ? lastL : null;
  const eCO: Expr = coL ? (coL.o.expr || 'happy') : 'happy';
  const z = 1.02 + 0.08 * eIO(k / Math.max(1, d));
  let bg: any = null, tag = '', cox = 1560, coy = 860;
  if (kind === 'flowers') {
    tag = 'MEDELLÍN · FLORES';
    bg = <svg width={W} height={H} style={{position: 'absolute'}}>
      <rect width={W} height={H} fill="#9fd8f5" />
      <path d="M0,520 Q300,300 620,460 T1260,380 T1920,470 V1080 H0 Z" fill="#5f9e4a" stroke={INK} strokeWidth={5} /><path d="M0,620 Q400,480 900,600 T1920,560 V1080 H0 Z" fill="#78b356" />
      {Array.from({length: 40}, (_, i) => <rect key={i} x={hash(i) * 1900} y={520 + hash(i * 3) * 120} width={14} height={18} fill="#f4efe1" stroke={INK} strokeWidth={1.5} />)}
      <rect y={820} width={W} height={260} fill="#c9a77a" />
      {Array.from({length: 9}, (_, i) => <g key={i} transform={`translate(${80 + i * 200},${900 + (i % 2) * 40})`}><path d="M-60,0 L-50,90 H50 L60,0 Z" fill={['#2a6f97', '#e76f51', '#2a9d8f'][i % 3]} stroke={INK} strokeWidth={4} /><Bouquet x={0} y={4} s={0.7} f={f} seed={i * 3} /></g>)}
      {[0, 1, 2].map((i) => { const x = ((k * 2.6 + i * 640) % 2400) - 300; const b = Math.abs(Math.sin(f * 0.15 + i)) * 10; return <g key={'s' + i} transform={`translate(${x},${640 - b})`}><Silleta f={f} seed={i * 5} s={0.8} /><g transform="translate(-110,-40)"><Ball c="CO" r={50} e="happy" t={f + i * 30} look={1} rot={Math.sin(f * 0.15 + i) * 6} blinkSeed={i} /></g></g>; })}
    </svg>;
    cox = 1640; coy = 880;
  } else if (kind === 'band') {
    tag = '¡VALLENATO!';
    bg = <svg width={W} height={H} style={{position: 'absolute'}}>
      <rect width={W} height={H} fill="#ffcf8a" /><circle cx={960} cy={420} r={420} fill="#ffe2b0" />
      {Array.from({length: 18}, (_, i) => <path key={i} d={`M960,420 L${960 + Math.cos(i * 0.35 + f * 0.004) * 1400},${420 + Math.sin(i * 0.35 + f * 0.004) * 1400} L${960 + Math.cos(i * 0.35 + 0.17 + f * 0.004) * 1400},${420 + Math.sin(i * 0.35 + 0.17 + f * 0.004) * 1400} Z`} fill="#fff" opacity={i % 2 ? 0.12 : 0} />)}
      <rect y={800} width={W} height={280} fill="#8a5330" /><rect y={790} width={W} height={20} fill="#6b3d1f" />
      {[['ACORDEÓN', 480, '#c1121f'], ['CAJA', 960, '#b5651d'], ['GUACHARACA', 1440, '#c8742c']].map(([t, x, c], i) => { const bounce = Math.abs(Math.sin(f * 0.16 + i * 1.3)) * 22; const pop = back((k - 10 - i * 18) / 14); return <g key={i} transform={`translate(${x},${640 - bounce}) scale(${pop})`}>
        {i === 0 && <g transform="scale(1.6)"><rect x={-90} y={-70} width={40} height={140} rx={8} fill="#c1121f" stroke={INK} strokeWidth={4} />{Array.from({length: 7}, (_, j) => <rect key={j} x={-50 + j * 14} y={-62} width={14} height={124} fill={j % 2 ? '#1b1430' : '#3a2f5a'} />)}<rect x={50} y={-70} width={44} height={140} rx={8} fill="#c1121f" stroke={INK} strokeWidth={4} />{Array.from({length: 10}, (_, j) => <rect key={j} x={56} y={-62 + j * 13} width={32} height={9} fill={j % 2 ? '#1b1430' : '#fffaf0'} />)}</g>}
        {i === 1 && <g transform="scale(1.6)"><path d="M-55,-60 H55 L45,70 H-45 Z" fill="#b5651d" stroke={INK} strokeWidth={4} /><ellipse cy={-60} rx={55} ry={14} fill="#f2e2c4" stroke={INK} strokeWidth={4} /><path d="M-50,10 H50" stroke="#fcd116" strokeWidth={6} /></g>}
        {i === 2 && <g transform="rotate(-30) scale(1.5)"><rect x={-14} y={-90} width={28} height={180} rx={14} fill="#c8742c" stroke={INK} strokeWidth={4} />{Array.from({length: 12}, (_, j) => <line key={j} x1={-12} y1={-75 + j * 13} x2={12} y2={-75 + j * 13} stroke="#7a3e10" strokeWidth={3} />)}</g>}
        <text y={180} textAnchor="middle" fontFamily="Lilita" fontSize={48} fill={c as string} stroke={INK} strokeWidth={4} paintOrder="stroke">{t}</text>
      </g>; })}
      {[0, 1, 2, 3].map((i) => { const ph = ((f + i * 25) % 100) / 100; return <text key={i} x={300 + i * 420 + Math.sin(f * 0.05 + i) * 30} y={360 - ph * 200} fontFamily="Lilita" fontSize={70} fill={['#c1121f', '#003893', '#2a9d8f', '#e76f51'][i]} opacity={1 - ph}>♪</text>; })}
    </svg>;
    cox = 1760; coy = 900;
  } else if (kind === 'food') {
    tag = 'BANDEJA PAISA';
    const nl = LINES.find((l) => l.spk === 'N' && l.start >= s.start && l.start < s.end);
    const prog = nl ? clamp((f - nl.start) / Math.max(1, (nl.end - nl.start) * 0.5)) : 0;
    const items = 6; const shown = Math.floor(prog * items + 0.01);
    const lab = ['FRIJOLES', 'ARROZ', 'CHICHARRÓN', 'HUEVO', 'AGUACATE', 'PLÁTANO'];
    bg = <svg width={W} height={H} style={{position: 'absolute'}}>
      <rect width={W} height={H} fill="#f6e7c8" />{Array.from({length: 12}, (_, r) => Array.from({length: 20}, (_, c) => <rect key={r + '_' + c} x={c * 100} y={r * 100} width={96} height={96} fill={(r + c) % 2 ? '#f0dcb0' : '#f6e7c8'} />))}
      <rect y={760} width={W} height={320} fill="#8a5330" /><rect y={750} width={W} height={24} fill="#6b3d1f" />
      <g transform="translate(820,700) scale(1.25)">
        <ellipse rx={420} ry={110} fill="#fffdf6" stroke={INK} strokeWidth={8} /><ellipse rx={350} ry={84} fill="#f2ede2" />
        {shown > 0 && <g transform={`scale(${back(clamp((prog * items - 0) / 0.5))})`}><ellipse cx={-210} cy={-10} rx={110} ry={42} fill="#6b2f1a" stroke={INK} strokeWidth={4} />{Array.from({length: 14}, (_, i) => <ellipse key={i} cx={-280 + (i % 7) * 22} cy={-24 + Math.floor(i / 7) * 22} rx={9} ry={6} fill="#8a3e22" />)}</g>}
        {shown > 1 && <g transform={`scale(${back(clamp((prog * items - 1) / 0.5))})`}><ellipse cx={-40} cy={-30} rx={90} ry={42} fill="#fffaf0" stroke={INK} strokeWidth={4} />{Array.from({length: 18}, (_, i) => <ellipse key={i} cx={-100 + (i % 6) * 22} cy={-50 + Math.floor(i / 6) * 18} rx={6} ry={3} fill="#e8e0cc" />)}</g>}
        {shown > 2 && <g transform={`scale(${back(clamp((prog * items - 2) / 0.5))})`}><path d="M80,-50 h130 v40 h-130 Z" fill="#c8742c" stroke={INK} strokeWidth={4} />{[0, 1, 2, 3].map((i) => <path key={i} d={`M${90 + i * 30},-50 v40`} stroke="#8a4a1e" strokeWidth={4} />)}</g>}
        {shown > 3 && <g transform={`scale(${back(clamp((prog * items - 3) / 0.5))})`}><ellipse cx={250} cy={10} rx={70} ry={34} fill="#fff" stroke={INK} strokeWidth={4} /><circle cx={250} cy={6} r={22} fill="#ffb703" stroke={INK} strokeWidth={3} /></g>}
        {shown > 4 && <g transform={`scale(${back(clamp((prog * items - 4) / 0.5))})`}><path d="M60,30 q50,-40 100,0 q-50,40 -100,0 Z" fill="#7cb342" stroke={INK} strokeWidth={4} /><path d="M80,30 q30,-22 60,0 q-30,22 -60,0 Z" fill="#c5e1a5" /></g>}
        {shown > 5 && <g transform={`scale(${back(clamp((prog * items - 5) / 0.5))})`}><path d="M-150,50 q60,-50 140,0" stroke="#e9a35d" strokeWidth={34} strokeLinecap="round" fill="none" /><path d="M-150,50 q60,-50 140,0" stroke={INK} strokeWidth={40} strokeLinecap="round" fill="none" opacity={0.15} /></g>}
      </g>
      {lab.slice(0, shown).map((t, i) => <g key={t} transform={`translate(${330 + (i % 3) * 300},${230 + Math.floor(i / 3) * 90}) rotate(${i % 2 ? 3 : -3}) scale(${back(clamp((prog * items - i) / 0.4))})`}><rect x={-130} y={-36} width={260} height={64} rx={14} fill="#fffdf6" stroke={INK} strokeWidth={4} /><text y={12} textAnchor="middle" fontFamily="Lilita" fontSize={38} fill="#c1121f">{t}</text></g>)}
      <g transform="translate(1420,790)">{[0, 1, 2, 3, 4].map((i) => <ellipse key={i} cx={0} cy={-i * 16} rx={70} ry={20} fill={i % 2 ? '#f1d18a' : '#e9c46a'} stroke={INK} strokeWidth={4} />)}<text y={60} textAnchor="middle" fontFamily="Lilita" fontSize={34} fill="#fffdf6">AREPAS</text></g>
      <g transform="translate(1600,790)"><rect x={-22} y={-170} width={44} height={170} rx={12} fill="#cfe8ff" stroke={INK} strokeWidth={4} /><rect x={-10} y={-210} width={20} height={44} fill="#cfe8ff" stroke={INK} strokeWidth={4} /><rect x={-22} y={-120} width={44} height={50} fill="#c1121f" /><text y={60} textAnchor="middle" fontFamily="Lilita" fontSize={26} fill="#fffdf6">AGUARDIENTE</text></g>
    </svg>;
    cox = 1790; coy = 860;
  } else if (kind === 'birds') {
    tag = '195 INVITACIONES';
    bg = <svg width={W} height={H} style={{position: 'absolute'}}>
      <rect width={W} height={H} fill="#8fd3ff" /><circle cx={300} cy={180} r={80} fill="#fff4b0" />
      <path d="M0,820 Q480,760 960,800 T1920,790 V1080 H0 Z" fill="#78b356" />
      <g transform="translate(1500,860)">{Array.from({length: 8}, (_, i) => <rect key={i} x={-120 + (i % 4) * 8} y={-i * 22} width={180} height={110} rx={6} fill="#fffdf6" stroke={INK} strokeWidth={3} transform={`rotate(${(i % 3 - 1) * 4})`} />)}</g>
      {Array.from({length: 14}, (_, i) => { const t = ((k * 0.9 + i * 22) % 300) / 300; const x0 = 1450, y0 = 760; const x = lerp(x0, -200 + (i % 5) * 120, t), y = lerp(y0, 120 + (i % 4) * 90, eOut(t)) - Math.sin(t * Math.PI) * 120; const kind2 = i % 3; const fl = Math.sin(f * 0.6 + i) * 18;
        return <g key={i} transform={`translate(${x},${y}) scale(${kind2 === 0 ? 2 : 1.7})`} opacity={t < 0.95 ? 1 : 0}>
          {kind2 === 0 && <g><ellipse rx={36} ry={22} fill="#1b1430" /><path d={`M-10,-6 L-40,${-30 + fl} L-4,-2 Z`} fill="#1b1430" /><ellipse cx={-34} cy={-4} rx={30} ry={14} fill="#ffb703" stroke={INK} strokeWidth={3} /><path d="M-34,-10 l-36,6 l36,6 Z" fill="#ff7b00" /><circle cx={-22} cy={-8} r={4} fill="#fff" /></g>}
          {kind2 === 1 && <g><ellipse rx={22} ry={12} fill="#06d6a0" stroke={INK} strokeWidth={3} /><path d={`M0,-6 L10,${-34 + fl} L16,-6 Z`} fill="#118ab2" /><path d="M-22,-2 l-34,-4" stroke={INK} strokeWidth={4} /><circle cx={-12} cy={-4} r={3} fill={INK} /></g>}
          {kind2 === 2 && <g><ellipse rx={30} ry={18} fill="#e63946" stroke={INK} strokeWidth={3} /><path d={`M0,-8 L-20,${-36 + fl} L14,-8 Z`} fill="#ffd166" stroke={INK} strokeWidth={2} /><path d="M-30,-2 l-14,6 l14,4 Z" fill="#ffd166" /><circle cx={-18} cy={-6} r={4} fill="#fff" /></g>}
          <g transform="translate(10,20)"><rect x={-22} y={-14} width={44} height={28} rx={3} fill="#fffdf6" stroke={INK} strokeWidth={2.5} /><path d="M-22,-14 L0,2 L22,-14" stroke={INK} strokeWidth={2} fill="none" /><circle cx={0} cy={2} r={5} fill="#c1121f" /></g>
        </g>; })}
    </svg>;
    cox = 1720; coy = 880;
  }
  return <AbsoluteFill style={{overflow: 'hidden'}}>
    <div style={{position: 'absolute', inset: 0, transform: `scale(${z})`, transformOrigin: '60% 60%'}}>{bg}
      <Char a={{c: 'CO', x: cox, y: coy, r: 130, e: eCO, look: -1, lookY: -0.2}} f={f} ex={{dy: coL && coL.o.expr === 'laugh' ? -Math.abs(Math.sin(f * 0.2)) * 20 : 0}} />
    </div>
    <TagChip k={k} txt={tag} />
    {coL && <Bubble l={coL} f={f} x={(cox - W * 0.6) * z + W * 0.6} y={(coy - 170 - H * 0.6) * z + H * 0.6} />}
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- group-chat montage
const Msgs: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start;
  const texts: [string, string][] = TL.texts;
  const ang = LINES.find((l) => l.spk === 'CO' && l.start >= s.start && l.start < s.end);
  const eCO: Expr = ang && f >= ang.start ? 'angry' : k > 60 ? 'sad' : 'normal';
  const nShown = Math.min(texts.length, Math.max(0, Math.floor((k - 50) / 42) + 1));
  const lastL = lineAt(f);
  return <AbsoluteFill style={{overflow: 'hidden', background: 'radial-gradient(ellipse at 40% 50%, #7a4a1e, #2a160a)'}}>
    <svg width={W} height={H} style={{position: 'absolute'}}>{Array.from({length: 26}, (_, i) => <circle key={i} cx={hash(i * 3) * W} cy={hash(i * 7) * H} r={30 + hash(i) * 70} fill={['#FCD116', '#003893', '#CE1126', '#ff8fab'][i % 4]} opacity={0.12 + 0.06 * Math.sin(f * 0.05 + i)} />)}<Petals f={f} n={24} w={W} h={H} /></svg>
    <div style={{position: 'absolute', left: 700, top: 60, width: 540, height: 960, borderRadius: 64, background: '#111', border: `8px solid ${INK}`, boxShadow: '0 40px 80px rgba(0,0,0,.5)', transform: `translateY(${(1 - eOut(k / 20)) * 600}px) rotate(${-2 + Math.sin(f * 0.03)}deg)`}}>
      <div style={{position: 'absolute', left: 16, top: 16, right: 16, bottom: 16, borderRadius: 50, background: '#efe7dd', overflow: 'hidden'}}>
        <div style={{height: 96, background: '#fff', borderBottom: '2px solid #ddd', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, fontFamily: 'Fredoka', fontWeight: 700, fontSize: 28, color: INK}}><FlagDot c="CO" s={44} />Boda de Colombia 💍 (195)</div>
        {texts.map(([c, t], i) => { const u = back((k - 50 - i * 42) / 12); if (i >= nShown) return null; return <div key={c} style={{margin: '18px 18px 0', display: 'flex', gap: 12, alignItems: 'flex-start', transform: `scale(${u})`, transformOrigin: 'left center'}}>
          <FlagDot c={c} s={52} />
          <div style={{background: '#fff', borderRadius: 22, padding: '10px 18px', border: '2px solid #e2e2e2', maxWidth: 380}}>
            <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 20, color: '#8e8e93'}}>{NAME[c]}</div>
            <div style={{fontFamily: 'Fredoka', fontWeight: 600, fontSize: 26, color: INK, lineHeight: 1.18}}>{t}</div>
          </div>
        </div>; })}
      </div>
    </div>
    {texts.map(([c], i) => { const kk = k - 50 - i * 42; if (kk < 0 || kk > 30) return null; return <div key={'n' + c} style={{position: 'absolute', left: 1270, top: 180 + i * 64, fontFamily: 'Lilita', fontSize: 54, color: '#ff4d4d', WebkitTextStroke: `3px ${INK}`, opacity: 1 - kk / 30, transform: `translateY(${-kk * 2}px)`}}>✘ CANCELA</div>; })}
    <Char a={{c: 'CO', x: 330, y: 850, r: 130, e: eCO, look: 1, lookY: -0.3}} f={f} />
    {lastL && lastL.spk === 'CO' && lastL.start >= s.start && <Bubble l={lastL} f={f} x={330} y={690} />}
    <Narration f={f} />
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- Venezuela runs through the rainy streets of Cartagena
const Street: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start, s0 = s.start, s1 = s.end;
  const tr = optAt(f, 'trek', s0, s1); const st = (tr.v as number) || 1; const tk = f - (tr.at > 0 ? tr.at : s0);
  const z = st === 1 ? lerp(0.85, 0.95, eIO(k / 300)) : lerp(1.2, 1.3, eIO(tk / 300));
  const run = f * 9;
  const step = Math.abs(Math.sin(f * 0.32));
  const vx = 900, vy = 840 - step * 26;
  const lastL = lineAt(f);
  const cols = ['#f4a261', '#2a9d8f', '#e9c46a', '#e76f51', '#90be6d', '#f28482', '#4cc9f0'];
  return <AbsoluteFill style={{overflow: 'hidden', background: '#1d2440'}}>
    <div style={{position: 'absolute', inset: 0, transform: `scale(${z})`, transformOrigin: `${vx}px 700px`}}>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs><linearGradient id="stsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1d2440" /><stop offset="1" stopColor="#4a5578" /></linearGradient><radialGradient id="lampg" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#ffe8a3" stopOpacity="0.5" /><stop offset="1" stopColor="#ffe8a3" stopOpacity="0" /></radialGradient></defs>
        <rect width={W} height={H} fill="url(#stsky)" />
        <g transform={`translate(${-((run * 0.35) % 2100)},0)`}>{Array.from({length: 14}, (_, i) => { const w = 260 + (i % 3) * 40; return <g key={i} transform={`translate(${i * 300},760)`}><rect x={0} y={-460} width={w} height={460} fill={cols[i % 7]} stroke={INK} strokeWidth={5} opacity={0.8} /><rect x={-6} y={-476} width={w + 12} height={20} fill="#8a4a30" />{[0, 1].map((j) => <g key={j} transform={`translate(${40 + j * 120},-380)`}><rect width={60} height={90} rx={30} fill="#ffd27a" opacity={0.85} /><rect x={-12} y={86} width={84} height={12} fill="#4f2b16" />{[0, 1, 2, 3].map((b) => <line key={b} x1={-6 + b * 24} y1={98} x2={-6 + b * 24} y2={126} stroke="#4f2b16" strokeWidth={5} />)}</g>)}<rect x={w / 2 - 30} y={-120} width={60} height={120} rx={6} fill="#4f2b16" /></g>; })}</g>
        <g transform={`translate(${-((run * 0.7) % 900)},0)`}>{Array.from({length: 4}, (_, i) => <g key={i} transform={`translate(${i * 900 + 300},860)`}><rect x={-7} y={-420} width={14} height={420} fill="#2b2f45" /><path d="M-30,-420 h60 l-10,-40 h-40 Z" fill="#2b2f45" /><circle cy={-410} r={16} fill="#ffe8a3" /><ellipse cy={-240} rx={220} ry={260} fill="url(#lampg)" /></g>)}</g>
        <rect y={860} width={W} height={220} fill="#4a4a5a" />
        <g transform={`translate(${-(run % 300)},0)`}>{Array.from({length: 9}, (_, i) => <g key={i}><ellipse cx={i * 300 + 120} cy={960 + (i % 2) * 40} rx={90} ry={14} fill="#7d8fb3" opacity={0.6} /><ellipse cx={i * 300 + 120} cy={960 + (i % 2) * 40} rx={60 + ((f * 2 + i * 20) % 40)} ry={8 + ((f * 2 + i * 20) % 40) / 5} fill="none" stroke="#b8c7e8" strokeWidth={2} opacity={1 - ((f * 2 + i * 20) % 40) / 40} /></g>)}</g>
        {st === 2 && <g transform={`translate(${lerp(2100, 1500, eOut(tk / 120))},860) rotate(-4)`}><rect x={-6} y={-240} width={12} height={240} fill="#5a3a1e" /><rect x={-160} y={-300} width={320} height={90} rx={10} fill="#fffdf6" stroke={INK} strokeWidth={6} /><text y={-242} textAnchor="middle" fontFamily="Lilita" fontSize={44} fill="#c1121f">IGLESIA →</text></g>}
      </svg>
      {/* splashes */}
      <svg width={W} height={H} style={{position: 'absolute', pointerEvents: 'none'}}>{step > 0.92 && Array.from({length: 8}, (_, i) => <circle key={i} cx={vx - 40 + i * 12} cy={950 - hash(i + Math.floor(f / 10)) * 40} r={6} fill="#b8c7e8" opacity={0.8} />)}</svg>
      {/* the rolled banner under the arm */}
      <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}><g transform={`translate(${vx + 30},${vy + 30}) rotate(${-14 + Math.sin(f * 0.32) * 4})`}><rect x={-260} y={-34} width={520} height={68} rx={34} fill="#fffdf6" stroke={INK} strokeWidth={6} /><path d="M-200,-34 V34 M-120,-34 V34 M120,-34 V34 M200,-34 V34" stroke="#c1121f" strokeWidth={6} /><ellipse cx={260} cy={0} rx={18} ry={34} fill="#f2e8cf" stroke={INK} strokeWidth={5} /></g></svg>
      <Char a={{c: 'VE', x: vx, y: vy, r: 124, e: (lastL && lastL.spk === 'VE' && f < lastL.end + 10 ? 'laugh' : 'scared') as Expr, look: 1, lookY: 0.1}} f={f} ex={{rot: 10 + Math.sin(f * 0.32) * 6, acc: ACC.VE, wet: 0.5}} />
    </div>
    <svg width={W} height={H} style={{position: 'absolute'}}><Rain f={f} n={260} w={W} h={H} sp={32} slant={-10} op={0.55} /></svg>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 60%, rgba(0,0,0,0) 40%, rgba(0,0,15,.55) 100%)'}} />
    {k < 150 && <div style={{position: 'absolute', left: 50, bottom: 50, padding: '12px 26px', borderRadius: 14, background: 'rgba(10,16,40,.85)', fontFamily: 'Lilita', fontSize: 40, color: '#a0e7ff', letterSpacing: 2, transform: `translateY(${(1 - eOut(k / 20)) * 80}px)`}}>MIENTRAS TANTO · BAJO LA LLUVIA</div>}
    {lastL && lastL.spk === 'VE' && lastL.start >= s0 && <Bubble l={lastL} f={f} x={(vx - 960) * z + 960} y={(vy - 150 - 700) * z + 700} />}
    <Narration f={f} />
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- fact cutaways (beige illustrated + ✔ DATO REAL)
const PAPER = '#efe3c8', INK2 = '#3b2f24';
const CutFrame: React.FC<{k: number; label: string; year: string; src: string; children: any}> = ({k, label, year, src, children}) => <AbsoluteFill style={{background: PAPER, overflow: 'hidden'}}>
  <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>{Array.from({length: 40}, (_, i) => <circle key={i} cx={hash(i * 13) * W} cy={hash(i * 7) * H} r={40 + hash(i) * 120} fill="#e6d6b4" opacity={0.25} />)}</svg>
  {children}
  <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 96, background: 'rgba(59,47,36,.94)', transform: `translateY(${(1 - eOut(k / 18)) * 100}px)`, display: 'flex', alignItems: 'center', padding: '0 40px', gap: 22}}>
    <div style={{padding: '6px 16px', borderRadius: 10, background: '#2a9d5c', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 24, color: '#fff', letterSpacing: 1.5, transform: `scale(${back((k - 8) / 12)})`, whiteSpace: 'nowrap'}}>✔ DATO REAL</div>
    <div style={{display: 'flex', flexDirection: 'column'}}>
      <div style={{fontFamily: 'Lilita', fontSize: 38, color: '#f6e7c1', letterSpacing: 2, lineHeight: 1.05}}>{label}</div>
      <div style={{fontFamily: 'Fredoka', fontWeight: 600, fontSize: 20, color: '#cdbb93'}}>Fuente: {src}</div>
    </div>
    <div style={{marginLeft: 'auto', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 30, color: '#ffd166', letterSpacing: 2, whiteSpace: 'nowrap'}}>{year}</div>
  </div>
  <AbsoluteFill style={{boxShadow: 'inset 0 0 200px rgba(90,60,20,.35)'}} />
</AbsoluteFill>;
const Peek: React.FC<{c: string; f: number; k: number; x?: number; e?: Expr; acc?: string[]}> = ({c, f, k, x = 1660, e = 'happy', acc}) => <div style={{position: 'absolute', left: x - 242, bottom: 40 + (1 - eOut((k - 20) / 20)) * -240, width: 484, height: 484}}>
  <Ball c={c} r={110} e={e} t={f} look={x > 960 ? -1 : 1} lookY={-0.5} rot={-8 + Math.sin(f * 0.08) * 5} acc={acc || ACC[c] || []} blinkSeed={2} sy={1 + amp(c, f) * 0.08} />
</div>;
const Big: React.FC<{x: number; y: number; k: number; t0: number; children: any; size?: number; color?: string; rot?: number}> = ({x, y, k, t0, children, size = 90, color = '#c1121f', rot = -4}) => <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${back((k - t0) / 16)}) rotate(${rot}deg)`, fontFamily: 'Lilita', fontSize: size, color, WebkitTextStroke: `4px ${INK2}`, textShadow: `0 6px 0 ${INK2}`, whiteSpace: 'nowrap'}}>{children}</div>;
const Badge: React.FC<{x: number; y: number; k: number; t0: number; top: string; mid: string}> = ({x, y, k, t0, top, mid}) => <g transform={`translate(${x},${y}) scale(${back((k - t0) / 16)}) rotate(-8)`}>
  <circle r={120} fill="#1d4e89" stroke={INK2} strokeWidth={7} /><circle r={98} fill="none" stroke="#f6e7c1" strokeWidth={4} strokeDasharray="10 8" />
  <text y={-30} textAnchor="middle" fontFamily="Lilita" fontSize={40} fill="#f6e7c1">{top}</text><text y={34} textAnchor="middle" fontFamily="Lilita" fontSize={58} fill="#ffd166">{mid}</text>
</g>;
const MapCard: React.FC<{ids: string[]; hi: Record<string, string>; box: [number, number, number, number]; f: number; k: number; merge?: number; fit?: string[]; extra?: (proj: any) => any}> = ({ids, hi, box, f, k, merge = 0, fit, extra}) => {
  const feats = ids.map(byId).filter(Boolean);
  const fitF = fit ? fit.map(byId).filter(Boolean) : feats.filter((x: any) => hi[x.id]);
  const proj = geoMercator().fitExtent([[box[0], box[1]], [box[2], box[3]]], {type: 'FeatureCollection', features: fitF} as any);
  const path = geoPath(proj);
  return <g>
    {COUNTRIES.map((c, i) => { const d = path(c); if (!d) return null; const col = hi[c.id]; return <path key={i} d={d} fill={col ? col : '#d8c9a6'} stroke={col && merge > 0.5 ? col : INK2} strokeWidth={col ? 4 : 2} opacity={col ? 1 : 0.9} />; })}
    {merge > 0 && Object.keys(hi).map((id) => { const c = byId(id); const d = c && path(c); return d ? <path key={'m' + id} d={d} fill="none" stroke="#c1121f" strokeWidth={10 * merge} strokeLinejoin="round" opacity={0.8 * merge} /> : null; })}
    {extra && extra(proj)}
  </g>;
};
const CutScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start, d = s.end - s.start, p = s.p, u = k / Math.max(1, d);
  const cam = `scale(${1.02 + 0.06 * u}) translate(${-20 * u}px,0)`;
  let body: any = null;
  const img = p.img;
  if (img === 'coffee') {
    body = <><svg style={{position: 'absolute', inset: 0, transform: cam}} width={W} height={H}>
      <path d="M0,520 Q300,330 640,470 T1300,400 T1920,480 V1080 H0 Z" fill="#6f9a4a" stroke={INK2} strokeWidth={6} /><path d="M0,700 Q500,560 1000,690 T1920,650 V1080 H0 Z" fill="#8bb35a" stroke={INK2} strokeWidth={6} />
      {Array.from({length: 7}, (_, r) => Array.from({length: 14}, (_, c) => <g key={r + '_' + c} transform={`translate(${c * 140 + (r % 2) * 70},${560 + r * 70})`}><ellipse rx={36} ry={24} fill="#3f6e2f" stroke={INK2} strokeWidth={3} />{[0, 1, 2].map((j) => <circle key={j} cx={-12 + j * 12} cy={-4 + (j % 2) * 8} r={6} fill="#c1121f" />)}</g>))}
      {[[300, 470], [1500, 420]].map(([x, y], i) => <g key={i} transform={`translate(${x},${y})`}><rect x={-70} y={-80} width={140} height={80} fill="#fffaf0" stroke={INK2} strokeWidth={5} /><path d="M-90,-80 L0,-140 L90,-80 Z" fill="#c1121f" stroke={INK2} strokeWidth={5} /><rect x={-20} y={-50} width={40} height={50} fill={['#2a9d8f', '#1d4e89'][i]} /></g>)}
      <Badge x={980} y={300} k={k} t0={30} top="UNESCO" mid="2011" />
    </svg><Big x={980} y={150} k={k} t0={10} size={80} color="#ffd166">EJE CAFETERO</Big><Peek c="CO" f={f} k={k} x={1720} acc={['veil']} /></>;
  } else if (img === 'cartagena') {
    body = <><svg style={{position: 'absolute', inset: 0, transform: cam}} width={W} height={H}>
      <rect y={620} width={W} height={460} fill="#6fb3d2" stroke={INK2} strokeWidth={5} />{Array.from({length: 8}, (_, i) => <path key={i} d={`M${((i * 260 + f * 2) % 2100) - 100},700 q40,-24 80,0 t80,0`} stroke="#fff" strokeWidth={5} fill="none" />)}
      <path d="M200,640 L360,420 H1560 L1720,640 Z" fill="#d9c69a" stroke={INK2} strokeWidth={7} />{Array.from({length: 16}, (_, i) => <rect key={i} x={380 + i * 74} y={396} width={44} height={28} fill="#d9c69a" stroke={INK2} strokeWidth={4} />)}
      {[400, 1520].map((x) => <g key={x} transform={`translate(${x},420)`}><rect x={-40} y={-100} width={80} height={100} fill="#e8d7a9" stroke={INK2} strokeWidth={5} /><path d="M-50,-100 Q0,-170 50,-100 Z" fill="#e8d7a9" stroke={INK2} strokeWidth={5} /><rect x={-12} y={-76} width={24} height={40} rx={12} fill={INK2} /></g>)}
      <g transform="translate(960,420)"><rect x={-200} y={-180} width={400} height={180} fill="#e8d7a9" stroke={INK2} strokeWidth={6} /><path d="M-230,-180 L-180,-260 H180 L230,-180 Z" fill="#cdb88a" stroke={INK2} strokeWidth={6} />{[-120, -40, 40, 120].map((x) => <rect key={x} x={x - 14} y={-150} width={28} height={60} fill={INK2} />)}<FlagSvg c="CO" x={-30} y={-360} w={110} f={f} /></g>
      <Badge x={1560} y={230} k={k} t0={40} top="UNESCO" mid="1984" />
    </svg><Big x={700} y={190} k={k} t0={15} size={80} color="#ffd166">CIUDAD AMURALLADA</Big></>;
  } else if (img === 'silleta') {
    body = <><svg style={{position: 'absolute', inset: 0, transform: cam}} width={W} height={H}>
      <rect y={800} width={W} height={280} fill="#c9a77a" />
      {[0, 1, 2, 3].map((i) => { const x = ((k * 2.2 + i * 520) % 2400) - 300; return <g key={i} transform={`translate(${x},${560 + Math.abs(Math.sin(f * 0.12 + i)) * -10})`}><Silleta f={f} seed={i * 3} s={1.1} /><g transform="translate(-154,-30)"><Ball c="CO" r={70} e="happy" t={f + i * 40} look={1} rot={Math.sin(f * 0.12 + i) * 6} blinkSeed={i + 2} /></g></g>; })}
      <g transform="translate(1500,260) rotate(6)"><rect x={-130} y={-60} width={260} height={120} rx={16} fill="#fffaf0" stroke={INK2} strokeWidth={6} /><text y={22} textAnchor="middle" fontFamily="Lilita" fontSize={70} fill="#c1121f">50 KG</text></g>
    </svg><Big x={700} y={200} k={k} t0={20} size={86} color="#ffd166">SILLETEROS · 1957</Big></>;
  } else if (img === 'flowers') {
    const g = eOut((k - 20) / 60);
    body = <><svg style={{position: 'absolute', inset: 0, transform: cam}} width={W} height={H}>
      {[['NL', 1, 520, '#f4a261'], ['CO', 2, 380, '#2a9d5c'], ['EC', 3, 270, '#c9a77a']].map(([c, rank, h, col], i) => { const x = [760, 1100, 420][i]; const hh = (h as number) * g; return <g key={c as string}><rect x={x - 130} y={860 - hh} width={260} height={hh} fill={col as string} stroke={INK2} strokeWidth={6} /><text x={x} y={860 - hh + 90} textAnchor="middle" fontFamily="Lilita" fontSize={96} fill="#fffaf0" stroke={INK2} strokeWidth={5} paintOrder="stroke">{rank}º</text><g transform={`translate(${x - 60},${860 - hh - 110})`}><svg width={120} height={80} viewBox="0 0 120 80"><Flag c={c as string} w={120} h={80} /></svg></g>{c === 'CO' && <Bouquet x={x} y={860 - hh - 120} s={0.9} f={f} seed={2} />}</g>; })}
      <rect x={200} y={860} width={1200} height={20} fill={INK2} />
      {Array.from({length: 5}, (_, i) => { const t = ((k * 0.8 + i * 70) % 340) / 340; return <g key={i} transform={`translate(${1150 + t * 900},${520 - t * 380}) rotate(-20)`} opacity={1 - t}><path d="M-60,0 H60 Q80,0 80,10 Q80,20 60,20 H-60 Z" fill="#fff" stroke={INK2} strokeWidth={4} /><path d="M-10,0 L-40,-40 H-20 L20,0 Z" fill="#ddd" stroke={INK2} strokeWidth={3} /></g>; })}
    </svg><Big x={1500} y={200} k={k} t0={30} size={80} color="#ffd166">2.º DEL MUNDO</Big><Peek c="CO" f={f} k={k} x={1740} acc={['veil']} /></>;
  } else if (img === 'vallenato') {
    body = <><svg style={{position: 'absolute', inset: 0, transform: cam}} width={W} height={H}>
      {[['ACORDEÓN', 420], ['CAJA', 860], ['GUACHARACA', 1300]].map(([t, x], i) => <g key={i} transform={`translate(${x},${560 + Math.sin(f * 0.15 + i) * 10}) scale(${back((k - 10 - i * 14) / 14)})`}>
        <circle r={190} fill="#f6e7c1" stroke={INK2} strokeWidth={6} />
        {i === 0 && <g transform="scale(1.3)"><rect x={-90} y={-70} width={40} height={140} rx={8} fill="#c1121f" stroke={INK2} strokeWidth={4} />{Array.from({length: 7}, (_, j) => <rect key={j} x={-50 + j * 14} y={-62} width={14} height={124} fill={j % 2 ? '#1b1430' : '#3a2f5a'} />)}<rect x={50} y={-70} width={44} height={140} rx={8} fill="#c1121f" stroke={INK2} strokeWidth={4} /></g>}
        {i === 1 && <g transform="scale(1.4)"><path d="M-55,-60 H55 L45,70 H-45 Z" fill="#b5651d" stroke={INK2} strokeWidth={4} /><ellipse cy={-60} rx={55} ry={14} fill="#f2e2c4" stroke={INK2} strokeWidth={4} /></g>}
        {i === 2 && <g transform="rotate(-30) scale(1.4)"><rect x={-14} y={-90} width={28} height={180} rx={14} fill="#c8742c" stroke={INK2} strokeWidth={4} />{Array.from({length: 12}, (_, j) => <line key={j} x1={-12} y1={-75 + j * 13} x2={12} y2={-75 + j * 13} stroke="#7a3e10" strokeWidth={3} />)}</g>}
        <text y={250} textAnchor="middle" fontFamily="Lilita" fontSize={50} fill={INK2}>{t}</text>
      </g>)}
      <Badge x={1640} y={290} k={k} t0={60} top="UNESCO" mid="2015" />
    </svg><Big x={860} y={150} k={k} t0={5} size={80} color="#ffd166">VALLENATO TRADICIONAL</Big></>;
  } else if (img === 'birds') {
    const n = Math.floor(eOut((k - 10) / 120) * 1866);
    body = <><svg style={{position: 'absolute', inset: 0, transform: cam}} width={W} height={H}>
      {Array.from({length: 60}, (_, i) => { const x = (hash(i) * 2200 + k * (1.5 + hash(i * 3) * 2)) % 2200 - 140; const y = 120 + hash(i * 7) * 620 + Math.sin(f * 0.05 + i) * 20; const fl = Math.sin(f * 0.5 + i) * 12; const col = ['#e63946', '#ffd166', '#06d6a0', '#118ab2', '#1b1430', '#f4a261'][i % 6]; return <g key={i} transform={`translate(${x},${y}) scale(${0.6 + hash(i * 5) * 0.8})`} opacity={i / 60 < eOut(k / 90) ? 1 : 0}><ellipse rx={22} ry={13} fill={col} stroke={INK2} strokeWidth={2.5} /><path d={`M-4,-6 L8,${-28 + fl} L14,-6 Z`} fill={col} stroke={INK2} strokeWidth={2} /><path d="M22,-2 l14,4 l-14,4 Z" fill="#ffb703" /><circle cx={12} cy={-4} r={3} fill="#fff" /></g>; })}
    </svg><Big x={960} y={480} k={k} t0={5} size={190} color="#ffd166">{n >= 1000 ? `${Math.floor(n / 1000)}.${String(n % 1000).padStart(3, '0')}` : n}</Big><Big x={960} y={650} k={k} t0={20} size={70} color="#f6e7c1">ESPECIES DE AVES</Big><Peek c="CO" f={f} k={k} x={1740} acc={['veil']} /></>;
  } else if (img === 'superclasico') {
    const t = eIO((k - 30) / 120);
    body = <><svg style={{position: 'absolute', inset: 0, transform: cam}} width={W} height={H}>
      <MapCard ids={['032', '724', '076', '152', '858', '600', '068', '604', '170', '862', '218', '484', '840', '250', '620', '504', '012', '478', '466', '686', '288', '324', '384', '430', '694', '624', '120', '566', '178', '180', '024', '516', '072', '710', '826', '372', '380', '276']} hi={{'032': '#74ACDF', '724': '#F1BF00'}} box={[260, 120, 1500, 900]} f={f} k={k} extra={(proj: any) => {
        const a = proj([-58.38, -34.6]), b = proj([-3.7, 40.42]); const mx = (a[0] + b[0]) / 2 - 160, my = (a[1] + b[1]) / 2 - 220;
        const dd = `M${a[0]},${a[1]} Q${mx},${my} ${b[0]},${b[1]}`;
        const pt = (q: number) => { const x = (1 - q) * (1 - q) * a[0] + 2 * (1 - q) * q * mx + q * q * b[0], y = (1 - q) * (1 - q) * a[1] + 2 * (1 - q) * q * my + q * q * b[1]; return [x, y]; };
        const [px, py] = pt(t);
        return <g><path d={dd} stroke="#c1121f" strokeWidth={8} fill="none" strokeDasharray="1600" strokeDashoffset={1600 * (1 - t)} /><circle cx={a[0]} cy={a[1]} r={14} fill="#c1121f" stroke={INK2} strokeWidth={4} /><circle cx={b[0]} cy={b[1]} r={14} fill="#c1121f" stroke={INK2} strokeWidth={4} />
          <g transform={`translate(${px},${py}) rotate(-35)`}><circle r={30} fill="#ffcc00" stroke={INK2} strokeWidth={4} /><circle r={30} fill="#0033a0" stroke={INK2} strokeWidth={4} clipPath="none" opacity={0.0} /><path d="M-30,0 H30" stroke="#0033a0" strokeWidth={18} /><circle r={30} fill="none" stroke={INK2} strokeWidth={4} /></g>
          <text x={a[0] - 40} y={a[1] + 60} textAnchor="middle" fontFamily="Lilita" fontSize={40} fill={INK2}>BUENOS AIRES</text><text x={b[0]} y={b[1] - 34} textAnchor="middle" fontFamily="Lilita" fontSize={40} fill={INK2}>MADRID</text></g>;
      }} />
    </svg><Big x={1420} y={200} k={k} t0={120} size={96} color="#ffd166">~10.000 KM</Big><Peek c="AR" f={f} k={k} x={1740} acc={['scarfar']} /></>;
  } else if (img === 'samba') {
    body = <><svg style={{position: 'absolute', inset: 0, transform: cam}} width={W} height={H}>
      <path d="M0,300 L700,560 H1220 L1920,300 V1080 H0 Z" fill="#cdb88a" stroke={INK2} strokeWidth={6} /><path d="M700,560 H1220 L1600,1080 H320 Z" fill="#8a7a9a" stroke={INK2} strokeWidth={6} />
      {Array.from({length: 7}, (_, i) => <path key={i} d={`M${0},${360 + i * 60} L${660 - i * 40},${590 + i * 70}`} stroke="#a8946a" strokeWidth={6} />)}{Array.from({length: 7}, (_, i) => <path key={'r' + i} d={`M${1920},${360 + i * 60} L${1260 + i * 40},${590 + i * 70}`} stroke="#a8946a" strokeWidth={6} />)}
      {Array.from({length: 120}, (_, i) => { const side = i % 2; const t2 = hash(i); const x = side ? lerp(1300, 1880, t2) : lerp(40, 620, t2); const y = 380 + hash(i * 3) * 380 + Math.sin(f * 0.3 + i) * 4; return <circle key={i} cx={x} cy={y} r={9} fill={['#ffdf00', '#009c3b', '#ff4d6d', '#4cc9f0'][i % 4]} />; })}
      {[0, 1].map((i) => { const y = 1100 - ((k * 1.6 + i * 260) % 700); const sc = lerp(0.4, 1.2, (y - 560) / 520); return <g key={i} transform={`translate(960,${y}) scale(${Math.max(0.3, sc)})`}><path d="M-200,40 H200 L170,-40 H-170 Z" fill={['#009c3b', '#7b2cbf'][i]} stroke={INK2} strokeWidth={5} />{Array.from({length: 9}, (_, j) => { const a = Math.PI * (1.1 + j * 0.1); return <path key={j} d={`M0,-40 Q${Math.cos(a) * 160},${-40 + Math.sin(a) * 200} ${Math.cos(a) * 240},${-40 + Math.sin(a) * 280}`} stroke={['#ffdf00', '#ff4d6d', '#4cc9f0'][j % 3]} strokeWidth={22} fill="none" strokeLinecap="round" />; })}</g>; })}
      <Badge x={1600} y={200} k={k} t0={40} top="NIEMEYER" mid="1984" />
    </svg><Big x={620} y={170} k={k} t0={10} size={86} color="#ffd166">SAMBÓDROMO</Big><Peek c="BR" f={f} k={k} x={300} /></>;
  } else if (img === 'equator') {
    body = <><svg style={{position: 'absolute', inset: 0, transform: cam}} width={W} height={H}>
      <MapCard ids={['218', '170', '604', '076', '862', '068', '591', '188', '328', '740']} hi={{'218': '#FFDD00'}} fit={['218', '170', '604']} box={[420, 250, 1300, 820]} f={f} k={k} extra={(proj: any) => {
        const a = proj([-95, 0]), b = proj([-55, 0]); const q = proj([-78.47, -0.18]); const t = eOut((k - 20) / 60);
        return <g><line x1={a[0]} y1={a[1]} x2={lerp(a[0], b[0], t)} y2={b[1]} stroke="#c1121f" strokeWidth={10} strokeDasharray="30 14" /><text x={b[0] - 10} y={b[1] - 20} textAnchor="end" fontFamily="Lilita" fontSize={44} fill="#c1121f">ECUADOR 0°</text><circle cx={q[0]} cy={q[1]} r={14} fill="#1d4e89" stroke={INK2} strokeWidth={4} /><text x={q[0] - 20} y={q[1] + 54} textAnchor="end" fontFamily="Lilita" fontSize={40} fill={INK2}>QUITO</text></g>;
      }} />
    </svg><Big x={960} y={150} k={k} t0={15} size={84} color="#ffd166">ECUADOR = "ECUADOR"</Big><Peek c="EC" f={f} k={k} x={1740} /></>;
  } else if (img === 'atacama') {
    body = <><svg style={{position: 'absolute', inset: 0, transform: cam}} width={W} height={H}>
      <rect width={W} height={620} fill="#1b2350" />{Array.from({length: 120}, (_, i) => <circle key={i} cx={hash(i * 3) * W} cy={hash(i * 7) * 560} r={1.5 + hash(i) * 3} fill="#fff" opacity={0.4 + 0.6 * Math.abs(Math.sin(f * 0.05 + i))} />)}
      <path d="M0,620 Q400,520 800,600 T1600,570 T1920,600 V1080 H0 Z" fill="#c87f4a" stroke={INK2} strokeWidth={6} /><path d="M0,760 Q500,680 1000,760 T1920,740 V1080 H0 Z" fill="#d9965a" />
      {[[700, 610], [960, 580], [1220, 600]].map(([x, y], i) => <g key={i} transform={`translate(${x},${y})`}><rect x={-70} y={-60} width={140} height={60} fill="#f4f4f8" stroke={INK2} strokeWidth={5} /><path d="M-70,-60 A70,70 0 0 1 70,-60 Z" fill="#fff" stroke={INK2} strokeWidth={5} /><rect x={-12} y={-130} width={24} height={60} fill="#555" transform={`rotate(${-20 + i * 20} 0 -70)`} /></g>)}
      <g transform="translate(330,830)"><rect x={-60} y={-160} width={120} height={160} rx={10} fill="#cfe8ff" stroke={INK2} strokeWidth={5} opacity={0.9} /><rect x={-60} y={-8} width={120} height={8} fill="#1d4e89" /><text y={60} textAnchor="middle" fontFamily="Lilita" fontSize={36} fill={INK2}>LLUVIA: ~0</text></g>
    </svg><Big x={960} y={160} k={k} t0={15} size={80} color="#ffd166">EL DESIERTO MÁS SECO</Big><Peek c="CL" f={f} k={k} x={1740} /></>;
  } else if (img === 'grancolombia') {
    const mg = eIO((k - 140) / 60);
    body = <><svg style={{position: 'absolute', inset: 0, transform: cam}} width={W} height={H}>
      <MapCard ids={['170', '862', '218', '591', '604', '076', '188', '328', '740', '068']} hi={{'170': '#FCD116', '862': '#00247D', '218': '#FFDD00', '591': '#DA121A'}} box={[420, 140, 1260, 900]} f={f} k={k} merge={mg} extra={(proj: any) => <g opacity={1 - mg}>{[['COLOMBIA', -73.5, 4.2], ['VENEZUELA', -66.5, 7.2], ['ECUADOR', -78.4, -1.4], ['PANAMÁ', -80.2, 8.7]].map(([n, lo, la]) => { const q = proj([lo as number, la as number]); return <text key={n as string} x={q[0]} y={q[1]} textAnchor="middle" fontFamily="Lilita" fontSize={36} fill="#fffaf0" stroke={INK2} strokeWidth={5} paintOrder="stroke">{n}</text>; })}</g>} />
    </svg>{mg > 0.3 && <Big x={840} y={520} k={k} t0={160} size={92} color="#ffd166">GRAN COLOMBIA</Big>}<Big x={1500} y={170} k={k} t0={20} size={80} color="#c1121f">1819 – 1831</Big><Peek c="VE" f={f} k={k} x={1740} acc={ACC.VE} /></>;
  }
  return <CutFrame k={k} label={p.label} year={p.year} src={p.src || ''}>{body}</CutFrame>;
};
const FlagSvg: React.FC<{c: string; x: number; y: number; w: number; f: number}> = ({c, x, y, w, f}) => {
  const h = w * 0.66; const wav = (i: number) => Math.sin(f * 0.12 + i) * 5;
  const d = `M0,0 Q${w / 3},${wav(1)} ${(2 * w) / 3},${wav(2)} T${w},${wav(3)} V${h + wav(3)} Q${(2 * w) / 3},${h + wav(2)} ${w / 3},${h + wav(1)} T0,${h} Z`;
  return <g transform={`translate(${x},${y})`}><line x1={0} y1={0} x2={0} y2={h * 2.4} stroke={INK2} strokeWidth={6} /><clipPath id={`fp${c}${x}`}><path d={d} /></clipPath><g clipPath={`url(#fp${c}${x})`}><Flag c={c} w={w} h={h + 10} /></g><path d={d} fill="none" stroke={INK2} strokeWidth={4} /></g>;
};

// ---------------------------------------------------------------- the party: night plaza in Cartagena
const FPOS: Record<string, [number, number, number]> = {
  CO: [900, 820, 118], VE: [640, 840, 104], MX: [330, 880, 100], AR: [1240, 860, 100], ES: [1450, 900, 96], BR: [1650, 860, 100], PE: [160, 900, 90], EC: [470, 960, 88],
  CL: [1800, 960, 88], US: [1060, 970, 92], JP: [790, 990, 88], CU: [1340, 1010, 84], DO: [1560, 1010, 82], PA: [260, 1020, 84], KR: [1730, 1040, 80],
};
const DANCE: Record<string, (f: number) => {dx: number; dy: number; rot: number}> = {
  CO: (f) => ({dx: Math.sin(f * 0.08) * 30, dy: -Math.abs(Math.sin(f * 0.16)) * 26, rot: Math.sin(f * 0.08) * 10}),
  VE: (f) => ({dx: Math.sin(f * 0.12) * 40, dy: -Math.abs(Math.sin(f * 0.24)) * 30, rot: Math.sin(f * 0.12) * 14}),
  MX: (f) => ({dx: 0, dy: -Math.abs(Math.sin(f * 0.2)) * 50, rot: 0}),
  AR: (f) => ({dx: Math.sin(f * 0.06) * 20, dy: 0, rot: Math.sin(f * 0.18) * 18}),
  ES: (f) => ({dx: Math.sin(f * 0.05) * 14, dy: -Math.abs(Math.sin(f * 0.1)) * 10, rot: Math.sin(f * 0.1) * 8}),
  BR: (f) => ({dx: Math.sin(f * 0.25) * 26, dy: -Math.abs(Math.sin(f * 0.5)) * 22, rot: (f * 4) % 360 < 60 ? (f * 4) % 360 * 6 : 0}),
  PE: (f) => ({dx: 0, dy: -Math.abs(Math.sin(f * 0.09)) * 14, rot: Math.sin(f * 0.09) * 5}),
  EC: (f) => ({dx: Math.sin(f * 0.1) * 30, dy: -Math.abs(Math.sin(f * 0.2)) * 30, rot: 0}),
  CL: (f) => ({dx: 0, dy: -Math.abs(Math.sin(f * 0.07)) * 8, rot: Math.sin(f * 0.07) * 4}),
  US: (f) => ({dx: Math.sin(f * 0.15) * 34, dy: 0, rot: Math.sin(f * 0.3) * 6}),
  JP: (f) => ({dx: 0, dy: Math.floor(f / 15) % 2 ? -16 : 0, rot: 0}),
  CU: (f) => ({dx: Math.sin(f * 0.18) * 22, dy: -Math.abs(Math.sin(f * 0.18)) * 12, rot: Math.sin(f * 0.18) * 16}),
  DO: (f) => ({dx: Math.sin(f * 0.22) * 18, dy: -Math.abs(Math.sin(f * 0.44)) * 16, rot: Math.sin(f * 0.22) * 10}),
  PA: (f) => ({dx: Math.sin(f * 0.1) * 24, dy: -Math.abs(Math.sin(f * 0.2)) * 18, rot: 0}),
  KR: (f) => ({dx: 0, dy: -Math.abs(Math.sin(f * 0.3)) * 36, rot: Math.sin(f * 0.15) * 20}),
};
const Fiesta: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start, d = s.end - s.start;
  const lastL = lineAt(f);
  const ls = linesIn(s); let li = -1; for (let i = 0; i < ls.length; i++) if (ls[i].start <= f) li = i;
  const tgt = li >= 0 && ls[li].spk !== 'N' && ls[li].spk !== 'ALL' && FPOS[ls[li].spk] ? FPOS[ls[li].spk] : null;
  const z0 = tgt ? 1.35 : 1.0; const cx = tgt ? tgt[0] : 960, cy = tgt ? tgt[1] - 140 : 540;
  const lk = li >= 0 ? f - ls[li].start : k;
  const zz = z0 * (1 + 0.04 * clamp(lk / 300)) * (1 + 0.03 * (1 - eOut(lk / 12)));
  const tx = clamp(960 - cx * zz + 960 * 0, W - W * zz, 0) + (zz - 1) * 0, ty = clamp(540 - cy * zz + 540 * 0, H - H * zz, 0);
  const toast = optAt(f, 'toast', s.start, s.end); const tK = toast.v ? f - toast.at : -1;
  const conga = ['PE', 'EC', 'CU', 'DO', 'PA', 'KR'];
  const cols = ['#f4a261', '#2a9d8f', '#e9c46a', '#e76f51', '#90be6d', '#f28482', '#4cc9f0'];
  const scr = (x: number, y: number) => ({x: x * zz + tx + (W / 2) * 0, y: y * zz + ty});
  return <AbsoluteFill style={{overflow: 'hidden', background: '#140f2e'}}>
    <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '0 0', transform: `translate(${tx}px,${ty}px) scale(${zz})`}}>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs><linearGradient id="fsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#140f2e" /><stop offset="1" stopColor="#4a2a6a" /></linearGradient><radialGradient id="bulb" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#fff3b0" stopOpacity="0.8" /><stop offset="1" stopColor="#fff3b0" stopOpacity="0" /></radialGradient></defs>
        <rect width={W} height={H} fill="url(#fsky)" />
        {Array.from({length: 4}, (_, i) => { const ph = ((f + i * 61) % 170) / 170; const fx = 260 + i * 460, fy = 230 - ph * 80; return <g key={i} opacity={1 - ph}>{Array.from({length: 14}, (_, j) => { const a = (j / 14) * Math.PI * 2; return <line key={j} x1={fx + Math.cos(a) * ph * 30} y1={fy + Math.sin(a) * ph * 30} x2={fx + Math.cos(a) * ph * 120} y2={fy + Math.sin(a) * ph * 120} stroke={['#FCD116', '#ff4d6d', '#06d6a0', '#4cc9f0'][i]} strokeWidth={5} strokeLinecap="round" />; })}</g>; })}
        {Array.from({length: 7}, (_, i) => { const w = 300; return <g key={i} transform={`translate(${i * 280 - 40},700)`}><rect x={0} y={-420} width={w} height={420} fill={cols[i]} stroke={INK} strokeWidth={5} opacity={0.75} /><rect x={-6} y={-436} width={w + 12} height={20} fill="#8a4a30" />{[0, 1].map((j) => <rect key={j} x={50 + j * 130} y={-350} width={70} height={100} rx={35} fill="#ffd27a" opacity={0.9} />)}</g>; })}
        <ChurchFacadeMini />
        {[0, 1, 2].map((r) => <g key={r}><path d={`M0,${120 + r * 90} Q960,${260 + r * 90} 1920,${120 + r * 90}`} stroke="#2b2b2b" strokeWidth={3} fill="none" />{Array.from({length: 24}, (_, i) => { const t = i / 23; const x = t * 1920, y = 120 + r * 90 + Math.sin(t * Math.PI) * 140; const on = 0.6 + 0.4 * Math.sin(f * 0.15 + i * 1.7 + r); const c = ['#FCD116', '#ff4d6d', '#06d6a0', '#4cc9f0', '#ff8fab'][(i + r) % 5]; return <g key={i}><circle cx={x} cy={y + 12} r={26} fill={c} opacity={on * 0.25} /><circle cx={x} cy={y + 12} r={9} fill={c} opacity={on} /></g>; })}</g>)}
        <rect y={700} width={W} height={380} fill="#5a3a4a" />{Array.from({length: 10}, (_, r) => Array.from({length: 22}, (_, c) => <rect key={r + '_' + c} x={c * 90 + (r % 2) * 45 - 45} y={700 + r * 40} width={86} height={36} fill={(r + c) % 2 ? '#6b4558' : '#5a3a4a'} />))}
        {Array.from({length: 6}, (_, i) => <ellipse key={i} cx={200 + i * 300} cy={900} rx={160} ry={50} fill={['#FCD116', '#ff4d6d', '#4cc9f0'][i % 3]} opacity={0.12 + 0.08 * Math.sin(f * 0.2 + i)} />)}
        {/* stage with the vallenato band */}
        <g transform="translate(1500,700)"><rect x={-20} y={-40} width={420} height={40} fill="#7a4a2a" stroke={INK} strokeWidth={5} /><g transform={`translate(80,${-140 - Math.abs(Math.sin(f * 0.12)) * 10}) scale(0.9)`}><rect x={-90} y={-70} width={40} height={140} rx={8} fill="#c1121f" stroke={INK} strokeWidth={4} /><g transform={`scale(${1 + 0.16 * Math.sin(f * 0.25)},1)`}>{Array.from({length: 7}, (_, j) => <rect key={j} x={-50 + j * 14} y={-62} width={14} height={124} fill={j % 2 ? '#1b1430' : '#3a2f5a'} />)}</g><rect x={50} y={-70} width={44} height={140} rx={8} fill="#c1121f" stroke={INK} strokeWidth={4} /></g>
          <g transform={`translate(220,${-110 - Math.max(0, Math.sin(f * 0.5)) * 8})`}><path d="M-50,-50 H50 L40,60 H-40 Z" fill="#b5651d" stroke={INK} strokeWidth={4} /><ellipse cy={-50} rx={50} ry={13} fill="#f2e2c4" stroke={INK} strokeWidth={4} /></g>
          <g transform={`translate(330,-120) rotate(${-30 + Math.sin(f * 0.6) * 8})`}><rect x={-12} y={-80} width={24} height={160} rx={12} fill="#c8742c" stroke={INK} strokeWidth={4} /></g>
          {[0, 1, 2].map((i) => { const ph = ((f + i * 30) % 90) / 90; return <text key={i} x={60 + i * 120} y={-220 - ph * 120} fontFamily="Lilita" fontSize={56} fill={['#FCD116', '#ff8fab', '#06d6a0'][i]} stroke={INK} strokeWidth={3} paintOrder="stroke" opacity={1 - ph}>♪</text>; })}
        </g>
      </svg>
      {/* conga line crossing behind */}
      {k > 200 && conga.map((c, i) => { const x = ((k - 200) * 3.2 - i * 110) % 2600 - 300; const y = 760 + Math.sin(x / 120) * 10; return <Char key={'cg' + c} a={{c, x: 2000 - x, y, r: 56, e: 'laugh', look: -1}} f={f + i * 9} ex={{acc: ACC[c], dy: -Math.abs(Math.sin(f * 0.25 + i)) * 16, rot: Math.sin(f * 0.25 + i) * 10}} />; })}
      {Object.keys(FPOS).filter((c) => !(k > 200 && conga.includes(c))).sort((a, b) => FPOS[a][1] - FPOS[b][1]).map((c) => { const [x, y, r] = FPOS[c]; const dn = (DANCE[c] || DANCE.CO)(f + c.charCodeAt(0) * 7); const talking = lastL && lastL.spk === c && f < lastL.end + 10;
        return <React.Fragment key={c}>
          {c === 'CO' && <Cafe x={x + 190} y={y + 60} s={0.62} f={f} e="happy" steam={1} love={0.8} look={-0.8} dy={dn.dy * 0.6} />}
          <Char a={{c, x: x + dn.dx, y, r, e: (talking ? 'happy' : 'laugh') as Expr, look: x > 960 ? -1 : 1}} f={f + c.charCodeAt(1) * 5} ex={{dy: dn.dy, rot: dn.rot, acc: ACC[c] || []}} />
          {tK >= 0 && tK < 300 && <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none'}}><g transform={`translate(${x + dn.dx + (x > 960 ? -r * 0.9 : r * 0.9)},${y + dn.dy - r * 0.4 - eOut(tK / 20) * 40}) rotate(${(x > 960 ? 1 : -1) * 15 + Math.sin(f * 0.2) * 5})`}><path d="M-14,-40 H14 L10,0 Q0,8 -10,0 Z" fill="#e8f4ff" stroke={INK} strokeWidth={3} opacity={0.95} /><path d="M-12,-26 H12 L9,-2 Q0,4 -9,-2 Z" fill="#fff3c4" /><line x1={0} y1={4} x2={0} y2={26} stroke={INK} strokeWidth={3} /><ellipse cx={0} cy={28} rx={12} ry={4} fill="#e8f4ff" stroke={INK} strokeWidth={2} /></g></svg>}
        </React.Fragment>; })}
    </div>
    <svg style={{position: 'absolute', inset: 0}} width={W} height={H}><Confetti f={f} n={60} w={W} h={H} seed={3} /></svg>
    {tK >= 18 && tK < 60 && <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>{Array.from({length: 10}, (_, i) => { const a = (i / 10) * Math.PI * 2; const q = (tK - 18) / 42; return <line key={i} x1={960 + Math.cos(a) * q * 60} y1={420 + Math.sin(a) * q * 60} x2={960 + Math.cos(a) * q * 180} y2={420 + Math.sin(a) * q * 180} stroke="#ffd166" strokeWidth={8} strokeLinecap="round" opacity={1 - q} />; })}</svg>}
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 55%, rgba(10,4,20,.45) 100%)'}} />
    {lastL && lastL.start >= s.start && FPOS[lastL.spk] && f <= lastL.end + 26 && (() => { const [x, y, r] = FPOS[lastL.spk]; const q = scr(x, y - r * 1.25); return <Bubble l={lastL} f={f} x={q.x} y={q.y} />; })()}
    <Narration f={f} />
    <Shout f={f} />
  </AbsoluteFill>;
};
const ChurchFacadeMini: React.FC = () => <g transform="translate(960,700) scale(0.9)"><rect x={-220} y={-430} width={440} height={430} fill="#e0b048" stroke={INK} strokeWidth={6} /><path d="M-240,-430 L0,-560 L240,-430 Z" fill="#e0b048" stroke={INK} strokeWidth={6} /><path d="M-80,0 V-190 Q-80,-280 0,-280 Q80,-280 80,-190 V0 Z" fill="#ffd27a" stroke={INK} strokeWidth={6} /><circle cx={0} cy={-370} r={44} fill="#FCD116" stroke={INK} strokeWidth={5} /><rect x={160} y={-760} width={130} height={760} fill="#e0b048" stroke={INK} strokeWidth={6} /><path d="M150,-760 Q225,-880 300,-760 Z" fill="#b5603a" stroke={INK} strokeWidth={5} /></g>;

// ---------------------------------------------------------------- closing question (~3 s)
const QuestionScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start;
  return <AbsoluteFill style={{overflow: 'hidden', background: 'radial-gradient(ellipse at 50% 40%, #4a2a6a, #140f2e)'}}>
    <svg style={{position: 'absolute', inset: 0}} width={W} height={H}><Confetti f={f} n={70} w={W} h={H} seed={7} /></svg>
    <div style={{position: 'absolute', left: 0, right: 0, top: 210, textAlign: 'center', transform: `scale(${back(k / 12)})`, fontFamily: 'Lilita', fontSize: 116, lineHeight: 1.08, color: '#ffd166', WebkitTextStroke: '4px #1b1430', textShadow: '0 8px 0 #1b1430'}}>¿Y TÚ, A QUÉ BODA<br />IRÍAS? 💍</div>
    {['VE', 'MX', 'AR', 'CO', 'ES', 'BR', 'PE', 'CL'].map((c, i) => <Char key={c} a={{c, x: 250 + i * 203, y: 870 + (i % 2) * 24 + (1 - eOut((k - i * 3) / 16)) * 300, r: c === 'CO' ? 96 : 80, e: 'laugh', look: i < 4 ? 1 : -1}} f={f + i * 13} ex={{acc: ACC[c]}} />)}
  </AbsoluteFill>;
};

const Scene: React.FC<{s: any; f: number}> = ({s, f}) => {
  if (s.type === 'church') return <Church s={s} f={f} />;
  if (s.type === 'ext') return <Ext s={s} f={f} />;
  if (s.type === 'titlecard') return <TitleCard s={s} f={f} />;
  if (s.type === 'prep') return <Prep s={s} f={f} />;
  if (s.type === 'msgs') return <Msgs s={s} f={f} />;
  if (s.type === 'street') return <Street s={s} f={f} />;
  if (s.type === 'cut') return <CutScene s={s} f={f} />;
  if (s.type === 'fiesta') return <Fiesta s={s} f={f} />;
  if (s.type === 'question') return <QuestionScene s={s} f={f} />;
  return null;
};
const sameSet = (a: any, b: any) => a.type === 'church' && b.type === 'church';

export const BodaCO: React.FC = () => {
  const f = useCurrentFrame();
  let i = SCENES.findIndex((s) => s.start <= f && f < s.end);
  if (i < 0) i = SCENES.length - 1;
  const s = SCENES[i];
  const prev = i > 0 ? SCENES[i - 1] : null;
  const kk = f - s.start;
  const xf = prev && kk < XF && !sameSet(prev, s);
  const u = xf ? eIO(kk / XF) : 1;
  return <AbsoluteFill style={{background: '#efe3c8'}}>
    {xf && prev && <AbsoluteFill style={{transform: `scale(${1 + u * 0.06})`, filter: `blur(${u * 6}px)`}}><Scene s={prev} f={f} /></AbsoluteFill>}
    <AbsoluteFill style={{opacity: u, transform: xf ? `scale(${1.06 - u * 0.06})` : undefined}}><Scene s={s} f={f} /></AbsoluteFill>
    {(s.type === 'church' || s.type === 'ext' || s.type === 'prep') && <Narration f={f} />}
    {s.type === 'cut' && <Narration f={f} bottom={122} />}
    {s.type === 'church' && <Shout f={f} />}
    <CTA f={f} />
  </AbsoluteFill>;
};
