// "Nobody Came to Thanksgiving... Except ONE Country" - countryballs, 1080p60 (The USA Map)
import React from 'react';
import {AbsoluteFill, staticFile, useCurrentFrame, delayRender, continueRender} from 'remotion';
import {Ball, Expr, FlagDot, Flag, INK} from './ThxChars';
import {TL, W, H, clamp, eOut, eIO, back, lerp, hash, NAME, CROWD, ACC, LINES, SCENES, lineAt, amp, optAt, linesIn, Char, Bubble, Narration, Shout, CTA, Leaves, Rain, sty} from './ThxCore';
import {Room, HUD} from './ThxRoom';

const fh = delayRender('thx-fonts');
Promise.all([
  new FontFace('Lilita', `url(${staticFile('lilita.woff2')})`).load(),
  new FontFace('Fredoka', `url(${staticFile('fredoka700.woff2')})`, {weight: '700'}).load(),
  new FontFace('Fredoka', `url(${staticFile('fredoka600.woff2')})`, {weight: '600'}).load(),
]).then((fs) => { fs.forEach((f) => document.fonts.add(f)); continueRender(fh); }).catch(() => continueRender(fh));

export const THX_FRAMES = TL.total as number;
const XF = 16;
const LC = ['#d9480f', '#f59f00', '#c92a2a', '#e8590c', '#fab005'];

// ---------------------------------------------------------------- small illustrated props
const PumpkinS: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = '#e8731c'}) => <g transform={`translate(${x},${y}) scale(${s})`}>
  {[-34, -12, 12, 34].map((dx, i) => <ellipse key={i} cx={dx * 0.9} cy={-40} rx={30} ry={40} fill={c} stroke={INK} strokeWidth={4} />)}
  <ellipse cx={0} cy={-40} rx={26} ry={41} fill={c} stroke={INK} strokeWidth={4} /><path d="M0,-80 q4,-22 16,-28" stroke="#4f6b2a" strokeWidth={9} fill="none" strokeLinecap="round" />
</g>;
const Tree: React.FC<{x: number; y: number; s?: number; c: string; f: number; wind?: number}> = ({x, y, s = 1, c, f, wind = 0}) => <g transform={`translate(${x},${y}) scale(${s}) rotate(${Math.sin(f * 0.05 + x) * (1 + wind * 5)})`}>
  <path d="M-14,0 L-8,-120 L8,-120 L14,0 Z" fill="#5a3a22" stroke={INK} strokeWidth={4} />
  {[[0, -190, 90], [-60, -150, 62], [60, -152, 60], [-30, -230, 58], [35, -228, 56]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill={c} stroke={INK} strokeWidth={4} />)}
  {[[-40, -180], [30, -200], [10, -150], [-10, -240]].map(([cx, cy], i) => <circle key={'h' + i} cx={cx} cy={cy} r={12} fill="#fff" opacity={0.14} />)}
</g>;
// a live turkey (the bird)
export const Bird: React.FC<{s?: number; f: number; e?: string}> = ({s = 1, f, e}) => <g transform={`scale(${s})`}>
  {Array.from({length: 9}, (_, i) => { const a = -150 + i * 15; return <path key={i} d={`M0,-60 L${Math.cos((a * Math.PI) / 180) * 150},${-60 + Math.sin((a * Math.PI) / 180) * 150} L${Math.cos(((a + 13) * Math.PI) / 180) * 150},${-60 + Math.sin(((a + 13) * Math.PI) / 180) * 150} Z`} fill={['#8a4b1c', '#c8742c', '#e9c46a'][i % 3]} stroke={INK} strokeWidth={4} transform={`rotate(${Math.sin(f * 0.08) * 3})`} />; })}
  <ellipse cx={0} cy={-40} rx={80} ry={70} fill="#6b3f1d" stroke={INK} strokeWidth={5} />
  <path d="M20,-80 Q40,-150 70,-150 Q96,-148 92,-118 Q88,-96 60,-90 Q44,-60 30,-40 Z" fill="#6b3f1d" stroke={INK} strokeWidth={5} />
  <circle cx={74} cy={-130} r={22} fill="#8ecae6" stroke={INK} strokeWidth={4} /><circle cx={80} cy={-134} r={5} fill={INK} />
  <path d="M94,-128 l22,6 l-22,6 Z" fill="#f2b632" stroke={INK} strokeWidth={3} /><path d="M92,-118 q8,26 -8,34 q-10,-14 8,-34 Z" fill="#d62828" stroke={INK} strokeWidth={3} />
  {e && <text x={80} y={-170} textAnchor="middle" fontFamily="Lilita" fontSize={40} fill="#c1121f">{e}</text>}
  <path d="M-20,28 v40 l-14,10 M-20,68 l10,10 M20,28 v40 l-12,10 M20,68 l12,10" stroke="#e9a33a" strokeWidth={7} fill="none" strokeLinecap="round" />
</g>;
// bicycle (wheels rotate)
const Bike: React.FC<{f: number; spin?: number}> = ({f, spin = 1}) => <g>
  {[-130, 130].map((x) => <g key={x} transform={`translate(${x},0)`}><circle r={78} fill="none" stroke={INK} strokeWidth={9} /><circle r={70} fill="none" stroke="#555" strokeWidth={3} />{Array.from({length: 8}, (_, i) => <line key={i} x1={0} y1={0} x2={70} y2={0} stroke="#888" strokeWidth={2.5} transform={`rotate(${i * 22.5 + f * 6 * spin})`} />)}<circle r={9} fill="#333" /></g>)}
  <path d="M-130,0 L-30,-110 L90,-110 L130,0 M-30,-110 L10,0 L90,-110 M10,0 L-130,0" stroke="#1d6fb8" strokeWidth={12} fill="none" strokeLinejoin="round" />
  <path d="M90,-110 L104,-150 M84,-152 h44" stroke={INK} strokeWidth={9} strokeLinecap="round" />
  <path d="M-48,-122 h52" stroke={INK} strokeWidth={14} strokeLinecap="round" />
  <circle cx={10} cy={0} r={18} fill="none" stroke={INK} strokeWidth={6} />
</g>;
const Bouquet: React.FC<{f: number; s?: number}> = ({f, s = 1}) => <g transform={`scale(${s})`}>
  {Array.from({length: 13}, (_, i) => { const a = -1.1 + (i / 12) * 2.2; const L = 110 + (i % 3) * 30; const tx = Math.sin(a) * L * 0.7, ty = -Math.cos(a) * L; const sw = Math.sin(f * 0.1 + i) * 4; return <g key={i}><path d={`M0,0 Q${tx * 0.4},${ty * 0.5} ${tx + sw},${ty}`} stroke="#3f7d3a" strokeWidth={6} fill="none" /><g transform={`translate(${tx + sw},${ty})`}><path d="M-17,6 Q-21,-20 -8,-28 L0,-14 L8,-28 Q21,-20 17,6 Q0,18 -17,6 Z" fill={['#e63946', '#ff8c00', '#ffd166', '#ff4d8d', '#ffffff', '#c1121f'][i % 6]} stroke={INK} strokeWidth={3} /></g></g>; })}
  <path d="M-40,-10 L40,-10 L18,70 L-18,70 Z" fill="#fff3d6" stroke={INK} strokeWidth={5} /><path d="M-30,20 q30,14 60,0" stroke="#e76f24" strokeWidth={8} fill="none" />
</g>;

// ---------------------------------------------------------------- exterior: the house in autumn
const House: React.FC<{f: number; storm: number; flick: number}> = ({f, storm, flick}) => <g>
  <rect x={-330} y={-360} width={660} height={360} fill="#e8d9c0" stroke={INK} strokeWidth={7} />
  {Array.from({length: 9}, (_, i) => <line key={i} x1={-330} y1={-320 + i * 40} x2={330} y2={-320 + i * 40} stroke="#d2c2a6" strokeWidth={3} />)}
  <path d="M-380,-350 L0,-600 L380,-350 Z" fill="#7a3b1e" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
  <rect x={170} y={-590} width={70} height={140} fill="#7a4a3a" stroke={INK} strokeWidth={6} />
  {[0, 1, 2, 3].map((i) => { const ph = ((f * 0.8 + i * 40) % 160) / 160; return <circle key={i} cx={205 + ph * 120 * (1 + storm * 2) + Math.sin(f * 0.05 + i) * 10} cy={-620 - ph * 220} r={22 + ph * 40} fill="#dfe6ef" opacity={(1 - ph) * 0.55} />; })}
  {[[-250, -280], [120, -280]].map(([x, y], i) => <g key={i}><rect x={x} y={y} width={150} height={130} fill={flick ? '#3a3020' : '#ffd27a'} stroke={INK} strokeWidth={6} /><rect x={x} y={y} width={150} height={130} fill="#ffb347" opacity={flick ? 0 : 0.25 + 0.08 * Math.sin(f * 0.2 + i)} /><line x1={x + 75} y1={y} x2={x + 75} y2={y + 130} stroke={INK} strokeWidth={4} /><line x1={x} y1={y + 65} x2={x + 150} y2={y + 65} stroke={INK} strokeWidth={4} /></g>)}
  <rect x={-60} y={-200} width={120} height={200} fill="#7a3b1e" stroke={INK} strokeWidth={6} />
  {Array.from({length: 12}, (_, i) => { const a = (i / 12) * Math.PI * 2; return <circle key={i} cx={Math.cos(a) * 30} cy={-150 + Math.sin(a) * 30} r={10} fill={LC[i % 5]} stroke={INK} strokeWidth={2} />; })}
  <path d="M-90,0 h180 l20,24 h-220 Z" fill="#cfd8e3" stroke={INK} strokeWidth={4} />
  <PumpkinS x={-130} y={6} s={0.9} /><PumpkinS x={-200} y={10} s={0.6} c="#f2a33a" /><PumpkinS x={140} y={8} s={0.75} />
  <g transform="translate(-330,-360)"><path d="M0,0 Q330,60 660,0" stroke="#c2410c" strokeWidth={0} fill="none" /></g>
</g>;
const Ext: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start, d = s.end - s.start, storm = s.p.tod === 'storm' ? 1 : 0;
  const z = 1 + 0.1 * eIO(k / Math.max(1, d));
  const flick = storm && (Math.floor(k / 7) % 9 === 3 || Math.floor(k / 7) % 13 === 5) ? 1 : 0;
  const sky1 = storm ? '#0e1430' : '#f08a4b', sky2 = storm ? '#2a3354' : '#ffd9a0';
  return <AbsoluteFill style={{overflow: 'hidden', background: sky1}}>
    <div style={{position: 'absolute', inset: 0, transform: `scale(${z})`, transformOrigin: '50% 62%'}}>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs><linearGradient id="exsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={sky1} /><stop offset="1" stopColor={sky2} /></linearGradient></defs>
        <rect width={W} height={H} fill="url(#exsky)" />
        {!storm && <circle cx={1540} cy={300} r={90} fill="#fff1c1" opacity={0.9} />}
        {storm && (k % 150) < 5 && <rect width={W} height={H} fill="#fff" opacity={0.45} />}
        <path d="M0,640 Q300,560 640,620 T1300,600 T1920,630 V1080 H0 Z" fill={storm ? '#3b4a30' : '#9c6b2f'} />
        {Array.from({length: 9}, (_, i) => { const x = 60 + i * 230 + (i > 3 ? 260 : 0); if (x > 1900) return null; return <Tree key={i} x={x} y={660 + (i % 2) * 20} s={0.9 + (i % 3) * 0.15} c={LC[i % 5]} f={f} wind={storm} />; })}
        <path d="M0,820 Q480,760 960,800 T1920,790 V1080 H0 Z" fill={storm ? '#4c5a3a' : '#b5803a'} />
        <g transform="translate(960,850)"><House f={f} storm={storm} flick={flick} /></g>
        <g transform="translate(470,880)"><rect x={-6} y={-130} width={12} height={130} fill="#5a3a1e" /><rect x={-50} y={-190} width={100} height={64} rx={30} fill="#1d4e89" stroke={INK} strokeWidth={5} /><text y={-148} textAnchor="middle" fontFamily="Lilita" fontSize={28} fill="#fff">USA</text></g>
        <Leaves f={f} n={storm ? 70 : 34} w={W} h={H} sp={storm ? 4 : 1.1} wind={storm ? 5 : 0.7} size={1.3} />
        {storm && <Rain f={f} n={260} w={W} h={H} sp={26} wind={-9} op={0.55} />}
      </svg>
    </div>
    {storm > 0 && <AbsoluteFill style={{background: `rgba(10,16,40,${flick ? 0.35 : 0.15})`}} />}
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 60%, rgba(0,0,0,0) 45%, rgba(25,8,0,.45) 100%)'}} />
    {s.p.title && <div style={{position: 'absolute', left: 0, right: 0, top: 70, display: 'flex', justifyContent: 'center', opacity: eOut(k / 16), transform: `translateY(${(1 - eOut(k / 22)) * -60}px)`}}>
      <div style={{padding: '14px 40px', borderRadius: 18, background: 'linear-gradient(180deg,#fff8e8,#f3e2bf)', border: `5px solid ${INK}`, fontFamily: 'Lilita', fontSize: 54, color: '#c2410c', boxShadow: `0 8px 0 ${INK}`}}>🍂 {s.p.title} 🍂</div>
    </div>}
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- title card
const TitleCard: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start;
  return <AbsoluteFill style={{overflow: 'hidden'}}>
    <AbsoluteFill style={{filter: 'blur(14px) saturate(.7) brightness(.7)', transform: 'scale(1.1)'}}><Room s={SCENES[0]} f={SCENES[0].end - 2} /></AbsoluteFill>
    <svg style={{position: 'absolute', inset: 0}} width={W} height={H}><Leaves f={f} n={30} w={W} h={H} sp={1.1} wind={0.6} size={1.4} /></svg>
    <div style={{position: 'absolute', left: 430, top: 320, width: 1060, padding: '40px 0 46px', borderRadius: 30, background: 'rgba(255,248,232,.9)', border: `6px solid ${INK}`, boxShadow: `0 12px 0 ${INK}, 0 30px 80px rgba(0,0,0,.4)`, textAlign: 'center', opacity: eOut(k / 10), transform: `scale(${0.9 + 0.1 * eOut(k / 16)})`}}>
      <div style={{fontFamily: 'Lilita', fontSize: 62, color: '#7a3b1e', letterSpacing: 4}}>NOBODY CAME...</div>
      <div style={{fontFamily: 'Lilita', fontSize: 136, lineHeight: 1.05, color: '#ffb703', WebkitTextStroke: `6px ${INK}`, textShadow: `0 10px 0 ${INK}`, opacity: eOut((k - 30) / 10), transform: `scale(${0.85 + 0.15 * eOut((k - 30) / 16)})`}}>EXCEPT ONE</div>
    </div>
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- text messages montage
const Msgs: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start;
  const texts: [string, string][] = TL.texts;
  const lib = LINES.find((l) => l.o.liberia && l.start >= s.start && l.start < s.end);
  const sk = lib ? f - lib.start : -1;
  const ang = LINES.find((l) => l.spk === 'US' && l.start >= s.start && l.start < s.end);
  const eUS: Expr = ang && f >= ang.start ? 'angry' : k > 60 ? 'sad' : 'normal';
  const nShown = Math.min(texts.length, Math.max(0, Math.floor((k - 50) / 42) + 1));
  const lastL = lineAt(f);
  return <AbsoluteFill style={{overflow: 'hidden', background: 'radial-gradient(ellipse at 40% 50%, #9a4a1c, #3a1606)'}}>
    <svg width={W} height={H} style={{position: 'absolute'}}><Leaves f={f} n={40} w={W} h={H} sp={0.8} op={0.6} size={1.3} /></svg>
    <div style={{position: 'absolute', left: 700, top: 60, width: 520, height: 960, borderRadius: 64, background: '#111', border: `8px solid ${INK}`, boxShadow: '0 40px 80px rgba(0,0,0,.5)', transform: `translateY(${(1 - eOut(k / 24)) * 600}px) rotate(${-2 + Math.sin(f * 0.02) * 0.6}deg)`}}>
      <div style={{position: 'absolute', left: 16, top: 16, right: 16, bottom: 16, borderRadius: 50, background: '#f2f2f7', overflow: 'hidden'}}>
        <div style={{height: 96, background: '#fff', borderBottom: '2px solid #ddd', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, fontFamily: 'Fredoka', fontWeight: 700, fontSize: 28, color: INK}}><FlagDot c="US" s={44} />Thanksgiving 🦃 (195)</div>
        {texts.map(([c, t], i) => { const u = eOut((k - 50 - i * 42) / 12); if (i >= nShown) return null; const big = c === 'LR' && sk >= 0; return <div key={c} style={{margin: '18px 18px 0', display: 'flex', gap: 12, alignItems: 'flex-start', opacity: u, transform: `translateY(${(1 - u) * 20}px) scale(${big ? 1.05 : 1})`, transformOrigin: 'left center'}}>
          <FlagDot c={c} s={52} />
          <div style={{background: big ? '#fff3b0' : '#fff', borderRadius: 22, padding: '10px 18px', border: big ? `4px solid ${INK}` : '2px solid #e2e2e2', maxWidth: 360}}>
            <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 20, color: '#8e8e93'}}>{NAME[c]}</div>
            <div style={{fontFamily: 'Fredoka', fontWeight: 600, fontSize: 26, color: INK, lineHeight: 1.18}}>{t}</div>
          </div>
        </div>; })}
      </div>
    </div>
    {texts.map(([c], i) => { const kk = k - 50 - i * 42; if (kk < 0 || kk > 36) return null; return <div key={'n' + c} style={{position: 'absolute', left: 1250, top: 180 + i * 60, fontFamily: 'Lilita', fontSize: 50, color: '#ff4d4d', WebkitTextStroke: `3px ${INK}`, opacity: Math.sin((kk / 36) * Math.PI), transform: `translateY(${-kk * 1.5}px)`}}>✘ CANCELLED</div>; })}
    {sk >= 0 && lib && f < lib.end + 30 && <div style={{position: 'absolute', left: 1290, top: 380, opacity: eOut(sk / 12), transform: `scale(${0.9 + 0.1 * eOut(sk / 16)}) rotate(3deg)`}}>
      <svg width={480} height={400} viewBox="0 0 480 400"><rect x={20} y={20} width={440} height={340} rx={26} fill="#fffdf6" stroke={INK} strokeWidth={8} /><g transform="translate(50,50)"><svg width={150} height={80} viewBox="0 0 150 80"><Flag c="LR" w={150} h={80} /></svg></g><rect x={50} y={50} width={150} height={80} fill="none" stroke={INK} strokeWidth={4} />
        <text x={330} y={100} textAnchor="middle" fontFamily="Lilita" fontSize={46} fill={INK}>LIBERIA</text>
        <rect x={120} y={160} width={240} height={170} rx={14} fill="#fff" stroke={INK} strokeWidth={6} /><rect x={120} y={160} width={240} height={50} fill="#BF0A30" /><text x={240} y={196} textAnchor="middle" fontFamily="Lilita" fontSize={30} fill="#fff">NOVEMBER</text><text x={240} y={286} textAnchor="middle" fontFamily="Lilita" fontSize={60} fill={INK}>1st THU</text></svg>
    </div>}
    <Char a={{c: 'US', x: 330, y: 850, r: 130, e: eUS, look: 1, lookY: -0.3}} f={f} />
    {lastL && lastL.spk === 'US' && lastL.start >= s.start && <Bubble l={lastL} f={f} x={330} y={690} />}
    <Narration f={f} />
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- the ride: the Netherlands bikes through the storm with the flowers
const Storm: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start, s0 = s.start, s1 = s.end;
  const tr = optAt(f, 'trek', s0, s1); const st = (tr.v as number) || 1; const tk = f - (tr.at > 0 ? tr.at : s0);
  const z = st === 1 ? lerp(0.8, 0.9, eIO(k / 400)) : st === 2 ? lerp(1.05, 1.12, eIO(tk / 400)) : lerp(1.2, 1.28, eIO(tk / 400));
  const walk = f * 5;
  const gust = Math.max(0, Math.sin(f * 0.045)) ** 6;
  const bump = Math.abs(Math.sin(f * 0.3)) * 4;
  const dx = 960 - gust * 30, dy = 860 - bump;
  const lastL = lineAt(f);
  return <AbsoluteFill style={{overflow: 'hidden', background: '#0b1026'}}>
    <div style={{position: 'absolute', inset: 0, transform: `scale(${z})`, transformOrigin: `${dx}px 760px`}}>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs><linearGradient id="stsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0b1026" /><stop offset="1" stopColor="#3b3a5a" /></linearGradient><radialGradient id="lampg" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#ffe8a3" stopOpacity="0.55" /><stop offset="1" stopColor="#ffe8a3" stopOpacity="0" /></radialGradient></defs>
        <rect width={W} height={H} fill="url(#stsky)" />
        {(k % 200) < 5 && <rect width={W} height={H} fill="#fff" opacity={0.35} />}
        <g transform={`translate(${-(walk * 0.2) % 700},0)`}>{Array.from({length: 6}, (_, i) => <g key={i} transform={`translate(${i * 700 + 200},640)`}><rect x={0} y={-160} width={200} height={160} fill="#2a2440" /><path d="M-20,-160 L100,-240 L220,-160 Z" fill="#3a2a40" /><rect x={30} y={-110} width={40} height={40} fill="#ffd27a" opacity={0.8} /><rect x={130} y={-110} width={40} height={40} fill="#ffd27a" opacity={0.8} /></g>)}</g>
        <g transform={`translate(${-(walk * 0.45) % 520},0)`}>{Array.from({length: 6}, (_, i) => <Tree key={i} x={i * 520 + 120} y={720} s={1.1} c={LC[i % 5]} f={f} wind={1} />)}</g>
        <path d="M0,720 Q480,690 960,710 T1920,700 V1080 H0 Z" fill="#2f3a2a" />
        <g transform={`translate(${-(walk * 0.7) % 900},0)`}>{Array.from({length: 4}, (_, i) => <g key={i} transform={`translate(${i * 900 + 300},800)`}><rect x={-7} y={-400} width={14} height={400} fill="#2b2f45" /><path d="M-30,-400 h60 l-10,-40 h-40 Z" fill="#2b2f45" /><circle cy={-390} r={16} fill="#ffe8a3" /><ellipse cy={-220} rx={220} ry={260} fill="url(#lampg)" /></g>)}</g>
        <rect y={940} width={W} height={140} fill="#3d3d4a" />
        <g transform={`translate(${-(walk) % 240},0)`}>{Array.from({length: 11}, (_, i) => <rect key={i} x={i * 240} y={1000} width={120} height={10} fill="#e9e9ef" opacity={0.6} />)}{Array.from({length: 9}, (_, i) => <ellipse key={'p' + i} cx={i * 240 + 60} cy={970 + (i % 2) * 40} rx={60} ry={8} fill="#8fa4c8" opacity={0.35} />)}</g>
        {st === 3 && <g transform={`translate(${lerp(2100, 1560, eOut(tk / 140))},940) rotate(-4)`}><rect x={-6} y={-220} width={12} height={220} fill="#5a3a1e" /><rect x={-160} y={-270} width={320} height={90} rx={10} fill="#1d6b3a" stroke="#fff" strokeWidth={6} /><text y={-212} textAnchor="middle" fontFamily="Lilita" fontSize={44} fill="#fff">USA → 0.5 mi</text></g>}
      </svg>
      {/* bike + rider + flowers */}
      <div style={{position: 'absolute', left: dx - 400, top: dy - 520, width: 800, height: 700, transform: `rotate(${-3 - gust * 4}deg)`, transformOrigin: '400px 520px'}}>
        <svg width={800} height={700} style={{position: 'absolute', overflow: 'visible'}}><g transform="translate(400,600)"><Bike f={f} /><g transform="translate(150,-170) rotate(18)"><Bouquet f={f} s={0.9} /></g></g></svg>
      </div>
      <Char a={{c: 'NL', x: dx - 20, y: dy - 220, r: 104, e: (lastL && lastL.spk === 'NL' && f < lastL.end + 10 ? (st === 3 ? 'angry' : 'calm') : 'smug') as Expr, look: 1, lookY: 0.1}} f={f} ex={{rot: -6 - gust * 6, acc: ['hood', 'drops'], lively: 1}} />
    </div>
    <svg width={W} height={H} style={{position: 'absolute'}}><Rain f={f} n={300} w={W} h={H} sp={28} wind={-10 - gust * 8} op={0.6} /><Leaves f={f} n={40} w={W} h={H} sp={3} wind={-6 - gust * 6} size={1.4} /></svg>
    <AbsoluteFill style={{background: `rgba(200,210,255,${0.05 + gust * 0.12})`}} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 60%, rgba(0,0,0,0) 35%, rgba(0,0,15,.6) 100%)'}} />
    <div style={{position: 'absolute', left: 50, bottom: 50, padding: '12px 26px', borderRadius: 14, background: 'rgba(10,16,40,.85)', border: '3px solid #a0e7ff', fontFamily: 'Lilita', fontSize: 40, color: '#a0e7ff', letterSpacing: 2, opacity: clamp(1 - (k - 150) / 20), transform: `translateY(${(1 - eOut(k / 24)) * 60}px)`}}>MEANWHILE · IN THE STORM</div>
    <div style={{position: 'absolute', right: 40, top: 40, padding: '10px 22px', borderRadius: 14, background: 'rgba(255,248,232,.95)', border: `4px solid ${INK}`, fontFamily: 'Lilita', fontSize: 34, color: INK}}>🌧 WIND {Math.round(55 + gust * 25)} km/h · 🚲 {Math.round(18 + Math.sin(f * 0.05) * 2)} km/h</div>
    {lastL && lastL.spk === 'NL' && lastL.start >= s0 && <Bubble l={lastL} f={f} x={(dx - 20 - 960) * z + 960} y={(dy - 360 - 760) * z + 760} />}
    <Narration f={f} />
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- porch: the door opens
const Porch: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start;
  const op = eOut((k - 10) / 46);
  const lastL = lineAt(f);
  const nlSpk = lastL && lastL.spk === 'NL' && f < lastL.end + 10;
  const usL = lastL && lastL.spk === 'US' && lastL.start >= s.start ? lastL : null;
  const eUS: Expr = usL ? (usL.o.expr || 'shock') : k < 120 ? 'shock' : 'cry';
  const z = 1 + 0.04 * clamp(k / 700);
  return <AbsoluteFill style={{overflow: 'hidden', background: '#0e1630'}}>
    <div style={{position: 'absolute', inset: 0, transform: `scale(${z})`}}>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs><radialGradient id="spill" cx="0.3" cy="0.6" r="0.6"><stop offset="0" stopColor="#ffcf7a" stopOpacity="0.75" /><stop offset="1" stopColor="#ffcf7a" stopOpacity="0" /></radialGradient></defs>
        <rect width={W} height={H} fill="#16204a" />
        <rect x={0} y={0} width={900} height={880} fill="#e8d9c0" stroke={INK} strokeWidth={6} />
        {Array.from({length: 20}, (_, i) => <line key={i} x1={0} y1={40 + i * 44} x2={900} y2={40 + i * 44} stroke="#d2c2a6" strokeWidth={3} />)}
        <rect x={300} y={140} width={420} height={740} fill="#ffcf7a" stroke={INK} strokeWidth={8} />
        <rect x={300} y={140} width={420} height={740} fill="#ffb347" opacity={0.3 + 0.08 * Math.sin(f * 0.2)} />
        <g transform={`translate(300,140) scale(${1 - op * 0.85},1)`}><rect width={420} height={740} fill="#7a3b1e" stroke={INK} strokeWidth={6} /><g transform="translate(210,210)">{Array.from({length: 16}, (_, i) => { const a = (i / 16) * Math.PI * 2; return <circle key={i} cx={Math.cos(a) * 90} cy={Math.sin(a) * 90} r={22} fill={LC[i % 5]} stroke={INK} strokeWidth={3} />; })}</g></g>
        <path d="M0,880 H1920 V1080 H0 Z" fill="#7a5230" />{Array.from({length: 12}, (_, i) => <line key={i} x1={0} y1={900 + i * 16} x2={1920} y2={900 + i * 16} stroke="#5e3d22" strokeWidth={3} />)}
        <ellipse cx={600} cy={950} rx={700 * op} ry={150 * op} fill="url(#spill)" />
        <PumpkinS x={120} y={900} s={1.1} /><PumpkinS x={220} y={905} s={0.7} c="#f2a33a" />
        <rect x={1000} y={0} width={920} height={880} fill="#1b2650" />
        <path d="M1000,700 Q1400,640 1920,690 V880 H1000 Z" fill="#2f3a2a" />
        <rect x={1060} y={880} width={360} height={40} rx={8} fill="#7a3b1e" stroke={INK} strokeWidth={4} /><text x={1240} y={910} textAnchor="middle" fontFamily="Lilita" fontSize={26} fill="#fff">WELCOME</text>
        <g transform="translate(1600,870) rotate(-6) scale(1.1)"><Bike f={0} spin={0} /></g>
        <Rain f={f} n={140} w={W} h={H} sp={24} wind={-7} op={0.5} />
        <Leaves f={f} n={24} w={W} h={H} sp={2.5} wind={-3} size={1.2} />
      </svg>
      <Char a={{c: 'US', x: 520, y: 760, r: 128, e: eUS, look: 1}} f={f} ex={{dy: (1 - op) * 30}} />
      <Char a={{c: 'NL', x: 1250, y: 770, r: 128, e: (nlSpk ? 'happy' : 'calm') as Expr, look: -1}} f={f} ex={{acc: ['hood', 'drops'], rot: -4}} />
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none'}}><g transform={`translate(1110,${820 + Math.sin(f * 0.06) * 3}) rotate(-12)`}><Bouquet f={f} s={1.0} /></g></svg>
    </div>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 40% 60%, rgba(0,0,0,0) 40%, rgba(0,0,20,.5) 100%)'}} />
    {lastL && lastL.start >= s.start && (lastL.spk === 'NL' || lastL.spk === 'US') && <Bubble l={lastL} f={f} x={((lastL.spk === 'NL' ? 1250 : 520) - 960) * z + 960} y={((lastL.spk === 'NL' ? 770 : 760) - 160 - 540) * z + 540} />}
  </AbsoluteFill>;
};

const PAPER = '#efe3c8', INK2 = '#3b2f24';
const CutFrame: React.FC<{k: number; label: string; year: string; src: string; children: any}> = ({k, label, year, src, children}) => <AbsoluteFill style={{background: PAPER, overflow: 'hidden'}}>
  <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>{Array.from({length: 40}, (_, i) => <circle key={i} cx={hash(i * 13) * W} cy={hash(i * 7) * H} r={40 + hash(i) * 120} fill="#e6d6b4" opacity={0.25} />)}</svg>
  {children}
  <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 96, background: 'rgba(59,47,36,.94)', transform: `translateY(${(1 - eOut(k / 18)) * 100}px)`, display: 'flex', alignItems: 'center', padding: '0 40px', gap: 22}}>
    <div style={{padding: '6px 16px', borderRadius: 10, background: '#2a9d5c', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 24, color: '#fff', letterSpacing: 1.5, transform: `scale(${back((k - 8) / 12)})`}}>✔ REAL FACT</div>
    <div style={{display: 'flex', flexDirection: 'column'}}>
      <div style={{fontFamily: 'Lilita', fontSize: 38, color: '#f6e7c1', letterSpacing: 2, lineHeight: 1.05}}>{label}</div>
      <div style={{fontFamily: 'Fredoka', fontWeight: 600, fontSize: 20, color: '#cdbb93'}}>{src}</div>
    </div>
    <div style={{marginLeft: 'auto', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 30, color: '#ffd166', letterSpacing: 2}}>{year}</div>
  </div>
  <AbsoluteFill style={{boxShadow: 'inset 0 0 200px rgba(90,60,20,.35)'}} />
</AbsoluteFill>;
const Peek: React.FC<{c: string; f: number; k: number; x?: number; e?: Expr; acc?: string[]}> = ({c, f, k, x = 1660, e = 'happy', acc}) => <div style={{position: 'absolute', left: x - 242, bottom: 40 + (1 - eOut((k - 20) / 20)) * -240, width: 484, height: 484}}>
  <Ball c={c} r={110} e={e} t={f} look={x > 960 ? -1 : 1} lookY={-0.5} rot={-8 + Math.sin(f * 0.08) * 5} acc={acc || ACC[c] || []} blinkSeed={2} sy={1 + amp(c, f) * 0.08} />
</div>;
const Big: React.FC<{x: number; y: number; k: number; t0: number; children: any; size?: number; color?: string; rot?: number}> = ({x, y, k, t0, children, size = 90, color = '#c1121f', rot = -4}) => <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${back((k - t0) / 16)}) rotate(${rot}deg)`, fontFamily: 'Lilita', fontSize: size, color, WebkitTextStroke: `4px ${INK2}`, textShadow: `0 6px 0 ${INK2}`, whiteSpace: 'nowrap'}}>{children}</div>;
const FlagPole: React.FC<{c: string; x: number; y: number; w: number; f: number}> = ({c, x, y, w, f}) => {
  const h = w * 0.66; const wav = (i: number) => Math.sin(f * 0.12 + i) * 5;
  const d = `M0,0 Q${w / 3},${wav(1)} ${(2 * w) / 3},${wav(2)} T${w},${wav(3)} V${h + wav(3)} Q${(2 * w) / 3},${h + wav(2)} ${w / 3},${h + wav(1)} T0,${h} Z`;
  return <g transform={`translate(${x},${y})`}><line x1={0} y1={0} x2={0} y2={h * 3} stroke={INK2} strokeWidth={6} /><clipPath id={`fp${c}${x}`}><path d={d} /></clipPath><g clipPath={`url(#fp${c}${x})`}><Flag c={c} w={w} h={h + 10} /></g><path d={d} fill="none" stroke={INK2} strokeWidth={4} /></g>;
};
const Cal: React.FC<{x: number; y: number; top: string; big: string; col?: string; s?: number}> = ({x, y, top, big, col = '#c2410c', s = 1}) => <g transform={`translate(${x},${y}) scale(${s})`}><rect x={-130} y={-120} width={260} height={240} rx={16} fill="#fffaf0" stroke={INK2} strokeWidth={8} /><rect x={-130} y={-120} width={260} height={66} fill={col} stroke={INK2} strokeWidth={8} /><text y={-74} textAnchor="middle" fontFamily="Lilita" fontSize={40} fill="#fff">{top}</text><text y={60} textAnchor="middle" fontFamily="Lilita" fontSize={big.length > 4 ? 64 : 96} fill={INK2}>{big}</text></g>;
const Counter: React.FC<{x: number; y: number; v: string; label: string}> = ({x, y, v, label}) => <g transform={`translate(${x},${y})`}><rect x={-170} y={-70} width={340} height={140} rx={18} fill="#2b2118" stroke={INK2} strokeWidth={6} /><text y={14} textAnchor="middle" fontFamily="Lilita" fontSize={72} fill="#ffd166">{v}</text><text y={56} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={22} fill="#e6d6b4" letterSpacing={2}>{label}</text></g>;
const Ship: React.FC<{f: number}> = ({f}) => <g transform={`rotate(${Math.sin(f * 0.05) * 4})`}><path d="M-170,0 H170 L130,70 H-140 Z" fill="#8a5a2b" stroke={INK2} strokeWidth={7} /><path d="M-170,0 L-190,-30 L-130,0 Z" fill="#8a5a2b" stroke={INK2} strokeWidth={5} />{[-90, 10, 100].map((x, i) => <g key={x}><line x1={x} y1={0} x2={x} y2={-220 + i * 20} stroke={INK2} strokeWidth={7} /><path d={`M${x + 4},${-200 + i * 20} Q${x + 70},${-150 + i * 20} ${x + 4},${-100 + i * 20} Z M${x + 4},${-90 + i * 20} Q${x + 76},${-50 + i * 20} ${x + 4},${-14} Z`} fill="#f7f1e3" stroke={INK2} strokeWidth={4} /></g>)}<path d="M-20,-230 l40,10 l-40,10 Z" fill="#c1121f" />{[-120, -60, 0, 60, 120].map((x) => <circle key={x} cx={x} cy={30} r={8} fill="#3b2f24" />)}</g>;
const Waves: React.FC<{f: number; y: number}> = ({f, y}) => <g>{Array.from({length: 12}, (_, i) => <path key={i} d={`M${((i * 180 + f * 1.5) % 2100) - 100},${y + (i % 3) * 28} q45,-30 90,0 t90,0`} stroke="#5d8fb5" strokeWidth={7} fill="none" strokeLinecap="round" />)}</g>;
const Animal: React.FC<{kind: string; f: number}> = ({kind, f}) => {
  const st = Math.sin(f * 0.25) * 8;
  if (kind === 'elephant') return <g><ellipse cx={0} cy={-90} rx={110} ry={70} fill="#9aa3ad" stroke={INK2} strokeWidth={6} /><circle cx={100} cy={-120} r={50} fill="#9aa3ad" stroke={INK2} strokeWidth={6} /><path d={`M140,-110 q30,40 ${10 + st},90`} stroke="#9aa3ad" strokeWidth={22} fill="none" strokeLinecap="round" /><ellipse cx={80} cy={-120} rx={30} ry={40} fill="#b8c0c8" stroke={INK2} strokeWidth={4} /><circle cx={118} cy={-132} r={6} fill={INK2} />{[-70, -20, 30, 70].map((x, i) => <rect key={x} x={x - 15} y={-40} width={30} height={50} fill="#9aa3ad" stroke={INK2} strokeWidth={5} transform={`rotate(${(i % 2 ? st : -st) * 0.6} ${x} -40)`} />)}</g>;
  if (kind === 'camel') return <g><path d="M-90,-60 Q-60,-150 -20,-80 Q20,-150 60,-70 Q90,-70 90,-40 H-100 Z" fill="#d4a373" stroke={INK2} strokeWidth={6} /><path d="M80,-60 Q110,-120 130,-150" stroke="#d4a373" strokeWidth={24} fill="none" strokeLinecap="round" /><ellipse cx={140} cy={-156} rx={26} ry={16} fill="#d4a373" stroke={INK2} strokeWidth={5} /><circle cx={146} cy={-160} r={4} fill={INK2} />{[-80, -40, 30, 70].map((x, i) => <rect key={x} x={x - 8} y={-42} width={16} height={60} fill="#d4a373" stroke={INK2} strokeWidth={4} transform={`rotate(${(i % 2 ? st : -st) * 0.8} ${x} -42)`} />)}</g>;
  if (kind === 'bear') return <g><ellipse cx={0} cy={-70} rx={90} ry={60} fill="#7a4a2a" stroke={INK2} strokeWidth={6} /><circle cx={84} cy={-100} r={42} fill="#7a4a2a" stroke={INK2} strokeWidth={6} /><circle cx={70} cy={-140} r={14} fill="#7a4a2a" stroke={INK2} strokeWidth={4} /><circle cx={98} cy={-138} r={14} fill="#7a4a2a" stroke={INK2} strokeWidth={4} /><ellipse cx={112} cy={-92} rx={16} ry={12} fill="#c49a6c" /><circle cx={120} cy={-96} r={5} fill={INK2} /><circle cx={92} cy={-110} r={5} fill={INK2} />{[-60, -20, 30, 60].map((x, i) => <rect key={x} x={x - 14} y={-24} width={28} height={36} rx={8} fill="#7a4a2a" stroke={INK2} strokeWidth={4} transform={`rotate(${(i % 2 ? st : -st) * 0.6} ${x} -24)`} />)}</g>;
  return <g><circle cx={0} cy={-60} r={40} fill="#a0522d" stroke={INK2} strokeWidth={5} /><circle cx={0} cy={-120} r={34} fill="#a0522d" stroke={INK2} strokeWidth={5} /><ellipse cx={0} cy={-112} rx={22} ry={18} fill="#e9c49a" /><circle cx={-10} cy={-124} r={5} fill={INK2} /><circle cx={10} cy={-124} r={5} fill={INK2} /><path d={`M30,-60 q50,${-40 + st} 40,-90`} stroke="#a0522d" strokeWidth={10} fill="none" strokeLinecap="round" /><path d="M-20,-24 v30 M20,-24 v30" stroke="#a0522d" strokeWidth={12} strokeLinecap="round" /></g>;
};
const PhoneOld: React.FC<{f: number; ring: boolean}> = ({f, ring}) => <g transform={`rotate(${ring ? Math.sin(f * 1.4) * 7 : 0})`}><path d="M-160,60 Q-160,-40 0,-40 Q160,-40 160,60 L130,140 H-130 Z" fill="#e76f24" stroke={INK2} strokeWidth={8} /><circle cy={60} r={64} fill="#fffaf0" stroke={INK2} strokeWidth={6} />{Array.from({length: 10}, (_, i) => <circle key={i} cx={Math.cos(i * 0.6 - 2.4) * 42} cy={60 + Math.sin(i * 0.6 - 2.4) * 42} r={9} fill="#3b2f24" />)}<path d="M-190,-60 Q-190,-120 -120,-120 H120 Q190,-120 190,-60 L150,-50 Q140,-80 110,-80 H-110 Q-140,-80 -150,-50 Z" fill="#e76f24" stroke={INK2} strokeWidth={8} transform={`translate(0,${ring ? -14 - Math.abs(Math.sin(f * 0.7)) * 10 : 0})`} /></g>;
const House2: React.FC<{c: string; h: number}> = ({c, h}) => <g><path d={`M-60,0 V${-h} l20,-24 v-22 h80 v22 l20,24 V0 Z`} fill={c} stroke={INK2} strokeWidth={5} />{[0, 1, 2].map((r) => <g key={r}><rect x={-38} y={-h + 20 + r * 60} width={26} height={34} fill="#ffe7a3" stroke={INK2} strokeWidth={3} /><rect x={12} y={-h + 20 + r * 60} width={26} height={34} fill="#ffe7a3" stroke={INK2} strokeWidth={3} /></g>).slice(0, Math.floor(h / 70))}</g>;

const CutScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start, d = s.end - s.start, p = s.p, u = k / Math.max(1, d);
  const cam = `scale(${1.02 + 0.05 * eIO(u)}) translate(${-16 * eIO(u)}px,0)`;
  const img = p.img;
  const sv = (children: any) => <svg style={{position: 'absolute', inset: 0, transform: cam}} width={W} height={H}>{children}</svg>;
  const ap = (t0: number, dur = 18) => eOut((k - t0) / dur);
  let body: any = null;
  if (img === 'plymouth') {
    const days = 1 + Math.min(2, Math.floor(clamp((k - 60) / (d * 0.7)) * 3));
    body = <>{sv(<g>
      <path d="M0,560 Q480,520 960,560 T1920,540 V1080 H0 Z" fill="#d9c08a" />{[200, 520, 1500, 1780].map((x, i) => <Tree key={x} x={x} y={600} s={1.1} c={LC[i % 5]} f={f} />)}
      <g transform={`translate(860,700) scale(${0.9 + 0.1 * ap(0, 24)})`} opacity={ap(0)}><rect x={-520} y={-30} width={1040} height={40} rx={10} fill="#8a5a2b" stroke={INK2} strokeWidth={7} /><rect x={-490} y={10} width={24} height={120} fill="#6b4423" /><rect x={466} y={10} width={24} height={120} fill="#6b4423" />
        <PumpkinS x={-380} y={-24} s={0.8} /><PumpkinS x={300} y={-24} s={0.7} c="#f2a33a" />{[-250, -200, 380, 430].map((x, i) => <g key={x} transform={`translate(${x},-30) rotate(${i % 2 ? 15 : -15})`}><ellipse cx={0} cy={-55} rx={17} ry={52} fill="#f2b632" stroke={INK2} strokeWidth={3.5} /></g>)}
        <g transform="translate(-40,-30)"><ellipse rx={130} ry={26} fill="#fff" stroke={INK2} strokeWidth={5} /><path d="M-90,-6 Q-80,-60 -20,-64 Q50,-70 90,-10 Z" fill="#c8742c" stroke={INK2} strokeWidth={5} /></g>
        <g transform="translate(140,-30)"><path d="M-60,0 Q-50,-50 0,-50 Q50,-50 60,0 Z" fill="#a0522d" stroke={INK2} strokeWidth={5} />{[-30, 0, 30].map((x) => <circle key={x} cx={x} cy={-48} r={14} fill="#9d0208" stroke={INK2} strokeWidth={3} />)}</g></g>
      <g transform="translate(560,300)" opacity={ap(30)}><rect x={-140} y={-80} width={280} height={160} rx={18} fill="#fffaf0" stroke={INK2} strokeWidth={6} /><path d="M-60,-30 h120 l-10,-20 h-100 Z M-40,-50 v-40 h80 v40" fill="#26222e" stroke={INK2} strokeWidth={4} /><text y={60} textAnchor="middle" fontFamily="Lilita" fontSize={52} fill={INK2}>53</text></g>
      <g transform="translate(1160,300)" opacity={ap(50)}><rect x={-140} y={-80} width={280} height={160} rx={18} fill="#fffaf0" stroke={INK2} strokeWidth={6} /><path d="M0,-20 C30,-50 20,-80 0,-95 C-20,-80 -30,-50 0,-20 Z" fill="#c2410c" stroke={INK2} strokeWidth={4} /><line x1={0} y1={-90} x2={0} y2={-10} stroke={INK2} strokeWidth={3} /><text y={60} textAnchor="middle" fontFamily="Lilita" fontSize={52} fill={INK2}>~90</text></g>
      <text x={860} y={320} textAnchor="middle" fontFamily="Lilita" fontSize={80} fill={INK2} opacity={ap(70)}>+</text></g>)}
      <Big x={860} y={130} k={k} t0={20} size={84} color="#ffd166">HARVEST FEAST · 1621</Big>
      <div style={{position: 'absolute', left: 1450, top: 220, opacity: ap(90)}}><svg width={320} height={300}><Cal x={160} y={150} top="DAY" big={String(days)} col="#2a9d5c" /></svg></div></>;
  } else if (img === 'mayflower') {
    const t = eIO(clamp((k - 30) / (d * 0.75)));
    const day = Math.max(1, Math.round(t * 66));
    body = <>{sv(<g><rect y={520} width={W} height={560} fill="#9cc4de" /><Waves f={f} y={600} /><Waves f={f + 90} y={760} />
      <g transform="translate(140,500)"><rect x={-60} y={-120} width={180} height={120} fill="#c9b79c" stroke={INK2} strokeWidth={5} /><text x={30} y={30} textAnchor="middle" fontFamily="Lilita" fontSize={30} fill={INK2}>PLYMOUTH</text></g>
      <g transform="translate(1800,500)"><path d="M-100,0 Q-80,-120 0,-140 Q80,-120 100,0 Z" fill="#7cae5a" stroke={INK2} strokeWidth={5} /><text y={30} textAnchor="middle" fontFamily="Lilita" fontSize={30} fill={INK2}>AMERICA</text></g>
      <path d={`M260,520 Q960,380 1700,520`} stroke={INK2} strokeWidth={6} fill="none" strokeDasharray="20 14" opacity={0.6} />
      <g transform={`translate(${lerp(300, 1640, t)},${560 - Math.sin(t * Math.PI) * 120})`}><Ship f={f} /></g></g>)}
      <Big x={960} y={140} k={k} t0={10} size={92} color="#ffd166">THE MAYFLOWER</Big>
      <div style={{position: 'absolute', left: 300, top: 760}}><svg width={360} height={160}><Counter x={180} y={80} v={`DAY ${day}`} label="AT SEA" /></svg></div>
      <div style={{position: 'absolute', left: 1240, top: 760, opacity: ap(60)}}><svg width={360} height={160}><Counter x={180} y={80} v="102" label="PASSENGERS" /></svg></div><Peek c="UK" f={f} k={k} x={1740} e="smug" /></>;
  } else if (img === 'mexturkey') {
    body = <>{sv(<g><path d="M0,700 Q480,660 960,700 T1920,690 V1080 H0 Z" fill="#d9c08a" />
      <g transform="translate(330,700)" opacity={ap(0)}><path d="M-120,0 V-150 H120 V0 Z" fill="#e9c46a" stroke={INK2} strokeWidth={6} /><path d="M-150,-150 L0,-240 L150,-150 Z" fill="#b5523b" stroke={INK2} strokeWidth={6} /><rect x={-30} y={-80} width={60} height={80} fill="#7a4a2a" /></g>
      <g transform={`translate(760,${700 - Math.abs(Math.sin(f * 0.12)) * 10}) scale(${0.8 + 0.2 * ap(10, 24)})`}><Bird s={1.5} f={f} /></g>
      <g opacity={ap(30)}><FlagPole c="MX" x={1060} y={380} w={170} f={f} /></g>
      <g transform={`translate(${lerp(2100, 1500, eOut((k - d * 0.45) / 90))},760)`} opacity={k > d * 0.45 ? 1 : 0}><g transform="scale(0.6)"><Ship f={f} /></g><text y={110} textAnchor="middle" fontFamily="Lilita" fontSize={34} fill={INK2}>SPAIN · 1500s</text></g></g>)}
      <Big x={760} y={170} k={k} t0={20} size={80} color="#ffd166">ALREADY DOMESTICATED</Big><Peek c="MX" f={f} k={k} x={1760} e="laugh" /></>;
  } else if (img === 'turkname') {
    const word = 'TURKEY-COCK'; const ph2 = k > d * 0.62;
    const typed = ph2 ? 'TURKEY' : word.slice(0, Math.floor(clamp((k - d * 0.3) / 50) * word.length));
    body = <>{sv(<g>
      <g transform="translate(760,520) rotate(-2)"><rect x={-480} y={-300} width={960} height={600} rx={20} fill="#f6e7c1" stroke={INK2} strokeWidth={8} /><path d="M-480,-300 q-40,300 0,600 M480,-300 q40,300 0,600" stroke={INK2} strokeWidth={8} fill="#e6d0a0" />
        <text x={-420} y={-220} fontFamily="Lilita" fontSize={40} fill="#7a3b1e">ENGLISH NAMES · 1500s</text>
        <g opacity={ap(20)}><g transform="translate(-360,-60) rotate(-20) scale(0.8)"><ellipse cx={0} cy={-55} rx={17} ry={52} fill="#f2b632" stroke={INK2} strokeWidth={3.5} /></g><text x={-290} y={-80} fontFamily="Fredoka" fontWeight={700} fontSize={50} fill={INK2}>CORN = "TURKISH WHEAT"</text></g>
        <g opacity={ap(d * 0.3)}><g transform="translate(-360,170) scale(0.45)"><Bird f={f} /></g><text x={-290} y={140} fontFamily="Fredoka" fontWeight={700} fontSize={50} fill={INK2}>BIRD = "</text><text x={-80} y={140} fontFamily="Lilita" fontSize={58} fill="#c1121f">{typed}</text><text x={-80 + typed.length * 34} y={140} fontFamily="Fredoka" fontWeight={700} fontSize={50} fill={INK2}>"</text></g>
      </g></g>)}
      {ph2 && <Big x={760} y={900} k={k} t0={d * 0.62} size={96} color="#c1121f">→ TURKEY</Big>}<Peek c="TR" f={f} k={k} x={1700} e="shock" acc={['bib']} /></>;
  } else if (img === 'kinro') {
    body = <>{sv(<g><rect y={720} width={W} height={360} fill="#d8c9a6" />
      <g transform="translate(480,470)" opacity={ap(0)}><Cal x={0} y={0} top="NOVEMBER" big="23" s={1.4} /></g>
      <g opacity={ap(20)}><FlagPole c="JP" x={900} y={300} w={190} f={f} /></g>
      <g transform="translate(1250,700)" opacity={ap(40)}>{Array.from({length: 9}, (_, i) => <path key={i} d={`M${-40 + i * 10},0 Q${-60 + i * 14},-160 ${-80 + i * 20},-240`} stroke="#d4a24a" strokeWidth={8} fill="none" />)}<rect x={-50} y={-70} width={100} height={22} fill="#8a5a2b" /><text y={70} textAnchor="middle" fontFamily="Lilita" fontSize={36} fill={INK2}>HARVEST</text></g>
      <g transform="translate(1250,250)" opacity={ap(60)}><rect x={-160} y={-60} width={320} height={120} rx={14} fill="#fffaf0" stroke={INK2} strokeWidth={6} /><text y={18} textAnchor="middle" fontFamily="Lilita" fontSize={48} fill="#BC002D">勤労感謝の日</text></g></g>)}
      <Big x={760} y={150} k={k} t0={30} size={84} color="#ffd166">SINCE 1948</Big><Peek c="JP" f={f} k={k} x={1760} e="proud" /></>;
  } else if (img === 'macys') {
    body = <>{sv(<g><rect y={0} width={W} height={H} fill="#cfe6f5" />{Array.from({length: 9}, (_, i) => <rect key={i} x={i * 220 - 20} y={160 + (i % 3) * 60} width={200} height={600} fill={['#c9b8a6', '#b39c86', '#d8c7b3'][i % 3]} stroke={INK2} strokeWidth={4} />)}
      {Array.from({length: 9}, (_, i) => Array.from({length: 5}, (_, r) => <rect key={i + '_' + r} x={i * 220 + 20} y={210 + (i % 3) * 60 + r * 90} width={40} height={50} fill="#ffe7a3" opacity={0.7} />))}
      <rect y={640} width={W} height={440} fill="#8a8a94" /><line x1={0} y1={830} x2={W} y2={830} stroke="#fff" strokeWidth={8} strokeDasharray="60 40" />
      {['elephant', 'camel', 'bear', 'monkey'].map((kind, i) => { const x = ((f * 2.2 + i * 480) % 2400) - 300; return <g key={kind} transform={`translate(${x},${770 + (i % 2) * 40}) scale(1.25)`}><Animal kind={kind} f={f + i * 10} /></g>; })}
      <g transform="translate(960,120)"><rect x={-260} y={-50} width={520} height={100} rx={16} fill="#c1121f" stroke={INK2} strokeWidth={6} /><text y={18} textAnchor="middle" fontFamily="Lilita" fontSize={50} fill="#fff">PARADE · 1924</text></g></g>)}
      <Big x={960} y={330} k={k} t0={d * 0.35} size={80} color="#ffd166">REAL ZOO ANIMALS!</Big></>;
  } else if (img === 'cathanks') {
    body = <>{sv(<g><Leaves f={f} n={30} w={W} h={H} sp={1} size={2} op={0.9} />
      <g transform="translate(560,450) scale(0.9)" opacity={ap(0)}><rect x={-360} y={-300} width={720} height={560} rx={20} fill="#fffaf0" stroke={INK2} strokeWidth={8} /><rect x={-360} y={-300} width={720} height={100} fill="#d52b1e" /><text y={-232} textAnchor="middle" fontFamily="Lilita" fontSize={60} fill="#fff">OCTOBER</text>
        {Array.from({length: 35}, (_, i) => { const col = i % 7, row = Math.floor(i / 7); const day = i - 2; const hl = day === 14; return <g key={i} transform={`translate(${-300 + col * 100},${-150 + row * 85})`}>{hl && <circle r={40 * eOut((k - 50) / 20)} fill="#ffd166" stroke="#d52b1e" strokeWidth={6} />}{day > 0 && day <= 31 && <text y={14} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={36} fill={hl ? '#d52b1e' : INK2}>{day}</text>}</g>; })}
        <text x={-300} y={-180} fontFamily="Fredoka" fontWeight={700} fontSize={24} fill="#8a7a5a">S    M    T    W    T    F    S</text></g>
      <g opacity={ap(30)}><FlagPole c="CA" x={1130} y={300} w={190} f={f} /></g></g>)}
      <Big x={1300} y={160} k={k} t0={70} size={70} color="#ffd166">2nd MONDAY · SINCE 1957</Big><Peek c="CA" f={f} k={k} x={1700} e="happy" /></>;
  } else if (img === 'lions') {
    const bx = lerp(300, 1500, (k % 120) / 120), by = 560 - Math.sin(((k % 120) / 120) * Math.PI) * 300;
    body = <>{sv(<g><rect width={W} height={H} fill="#3c8d3c" />{Array.from({length: 11}, (_, i) => <g key={i}><line x1={i * 192} y1={200} x2={i * 192 - 120} y2={1080} stroke="#fff" strokeWidth={5} opacity={0.7} /><text x={i * 192 - 70} y={640} fontFamily="Lilita" fontSize={40} fill="#fff" opacity={0.5}>{[10, 20, 30, 40, 50, 40, 30, 20, 10, '', ''][i]}</text></g>)}
      <rect y={0} width={W} height={200} fill="#5c6b7a" />{Array.from({length: 60}, (_, i) => <circle key={i} cx={i * 33} cy={60 + (i % 3) * 40} r={12} fill={['#0076b6', '#b0b7bc', '#c83803'][i % 3]} opacity={0.8} />)}
      <g transform={`translate(${bx},${by}) rotate(${k * 8})`}><ellipse rx={44} ry={26} fill="#7a4a2a" stroke={INK2} strokeWidth={5} /><path d="M-14,0 h28 M-8,-6 v12 M0,-6 v12 M8,-6 v12" stroke="#fff" strokeWidth={3} /></g>
      <g transform="translate(960,900)"><rect x={-380} y={-70} width={760} height={140} rx={16} fill="#111" stroke={INK2} strokeWidth={6} /><rect x={-370} y={-60} width={370} height={120} fill="#0076b6" /><rect x={0} y={-60} width={370} height={120} fill="#c83803" /><text x={-185} y={20} textAnchor="middle" fontFamily="Lilita" fontSize={52} fill="#fff">LIONS</text><text x={185} y={20} textAnchor="middle" fontFamily="Lilita" fontSize={52} fill="#fff">BEARS</text></g></g>)}
      <Big x={960} y={300} k={k} t0={20} size={96} color="#ffd166">SINCE 1934</Big><Peek c="US" f={f} k={k} x={1740} e="happy" /></>;
  } else if (img === 'brazil') {
    body = <>{sv(<g><g transform="translate(560,450) rotate(-3) scale(0.82)" opacity={ap(0)}><rect x={-330} y={-380} width={660} height={760} fill="#fffaf0" stroke={INK2} strokeWidth={8} /><text y={-290} textAnchor="middle" fontFamily="Lilita" fontSize={56} fill="#009C3B">LEI Nº 781</text><text y={-230} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={34} fill={INK2}>17 · AGOSTO · 1949</text>{Array.from({length: 8}, (_, i) => <rect key={i} x={-260} y={-170 + i * 50} width={i % 3 === 2 ? 340 : 520} height={14} rx={7} fill="#d8c9a6" />)}<text y={260} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={32} fill={INK2}>DIA NACIONAL DE AÇÃO DE GRAÇAS</text>
        <g transform={`translate(190,300) rotate(-14) scale(${k > 60 ? 1 + 0.3 * (1 - eOut((k - 60) / 10)) : 0})`}><circle r={80} fill="none" stroke="#c1121f" strokeWidth={10} /><text y={14} textAnchor="middle" fontFamily="Lilita" fontSize={38} fill="#c1121f">OFICIAL</text></g></g>
      <g opacity={ap(30)}><FlagPole c="BR" x={1050} y={260} w={190} f={f} /></g><g transform="translate(1340,700)" opacity={ap(50)}><Cal x={0} y={0} top="NOVEMBER" big="4th THU" col="#009C3B" /></g></g>)}
      <Peek c="BR" f={f} k={k} x={1760} e="laugh" /></>;
  } else if (img === 'hale') {
    const yr = Math.round(lerp(1846, 1863, eIO(clamp((k - 20) / (d * 0.6)))));
    const done = k > d * 0.66;
    body = <>{sv(<g>
      <g transform="translate(320,600)" opacity={ap(0)}><rect x={-150} y={-120} width={300} height={220} rx={10} fill="#c1121f" stroke={INK2} strokeWidth={6} /><rect x={-130} y={-100} width={260} height={180} fill="#fffaf0" /><text y={-40} textAnchor="middle" fontFamily="Lilita" fontSize={30} fill={INK2}>MARY HAD A</text><text y={0} textAnchor="middle" fontFamily="Lilita" fontSize={30} fill={INK2}>LITTLE LAMB</text><g transform="translate(0,50)"><ellipse rx={40} ry={24} fill="#fff" stroke={INK2} strokeWidth={4} /><circle cx={40} cy={-10} r={14} fill="#fff" stroke={INK2} strokeWidth={4} /></g></g>
      {Array.from({length: 10}, (_, i) => { const t = ((k * 0.9 + i * 30) % 220) / 220; if (done) return null; return <g key={i} transform={`translate(${lerp(480, 1300, t)},${560 - Math.sin(t * Math.PI) * 260}) rotate(${-20 + t * 40})`} opacity={Math.sin(t * Math.PI)}><rect x={-50} y={-32} width={100} height={64} rx={6} fill="#fffaf0" stroke={INK2} strokeWidth={4} /><path d="M-50,-32 L0,6 L50,-32" stroke={INK2} strokeWidth={3} fill="none" /></g>; })}
      <g transform="translate(1450,560)"><rect x={-200} y={-200} width={400} height={300} fill="#f2e6cc" stroke={INK2} strokeWidth={7} /><path d="M-230,-200 L0,-330 L230,-200 Z" fill="#fffaf0" stroke={INK2} strokeWidth={7} />{[-150, -75, 0, 75, 150].map((x) => <rect key={x} x={x - 14} y={-200} width={28} height={300} fill="#fffaf0" stroke={INK2} strokeWidth={4} />)}<text y={150} textAnchor="middle" fontFamily="Lilita" fontSize={40} fill={INK2}>PRESIDENT</text></g>
      {done && <g transform={`translate(960,520) scale(${0.85 + 0.15 * eOut((k - d * 0.66) / 16)}) rotate(-3)`} opacity={eOut((k - d * 0.66) / 10)}><rect x={-330} y={-220} width={660} height={440} fill="#fffaf0" stroke={INK2} strokeWidth={8} /><text y={-130} textAnchor="middle" fontFamily="Lilita" fontSize={58} fill={INK2}>PROCLAMATION</text><text y={-70} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={34} fill={INK2}>NATIONAL THANKSGIVING · 1863</text>{Array.from({length: 4}, (_, i) => <rect key={i} x={-260} y={-30 + i * 40} width={520} height={12} rx={6} fill="#d8c9a6" />)}<text y={180} textAnchor="middle" fontFamily="Lilita" fontSize={44} fill="#1d4e89">A. LINCOLN ✔</text></g>}</g>)}
      <div style={{position: 'absolute', left: 760, top: 80}}><svg width={400} height={160}><Counter x={200} y={80} v={String(yr)} label={done ? 'MADE OFFICIAL' : '17 YEARS OF LETTERS'} /></svg></div><Peek c="US" f={f} k={k} x={1800} e="shock" /></>;
  } else if (img === 'talkline') {
    const n = Math.round(eOut(clamp((k - 40) / (d * 0.6))) * 100000);
    body = <>{sv(<g><g transform="translate(560,560) scale(1.3)"><PhoneOld f={f} ring={k % 140 < 90} /></g>
      {k % 140 < 90 && [0, 1, 2].map((i) => <path key={i} d={`M${820 + i * 40},${380 - i * 20} q40,40 0,80`} stroke="#e76f24" strokeWidth={8} fill="none" opacity={0.5 + 0.5 * Math.sin(f * 0.6 + i)} />)}
      <g transform="translate(1260,560)"><Counter x={0} y={0} v={`${n.toLocaleString('en-US')}+`} label="QUESTIONS A SEASON" /></g></g>)}
      <Big x={1260} y={300} k={k} t0={20} size={96} color="#ffd166">SINCE 1981</Big><Peek c="US" f={f} k={k} x={1760} e="scared" /></>;
  } else if (img === 'millions') {
    const n = Math.round(eOut(clamp((k - 20) / (d * 0.7))) * 46000000); const shown = Math.floor(eOut(clamp((k - 20) / (d * 0.7))) * 60);
    body = <>{sv(<g>{Array.from({length: shown}, (_, i) => <g key={i} transform={`translate(${160 + (i % 12) * 135},${400 + Math.floor(i / 12) * 105}) scale(0.28)`} opacity={eOut((shown - i) / 3)}><Bird f={f + i * 5} /></g>)}</g>)}
      <div style={{position: 'absolute', left: 0, right: 0, top: 60, textAlign: 'center', fontFamily: 'Lilita', fontSize: 130, color: '#ffd166', WebkitTextStroke: `6px ${INK2}`, textShadow: `0 10px 0 ${INK2}`}}>{n.toLocaleString('en-US')}</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 220, textAlign: 'center', fontFamily: 'Lilita', fontSize: 48, color: INK2}}>TURKEYS EVERY THANKSGIVING</div></>;
  } else if (img === 'pardon') {
    body = <>{sv(<g><rect y={760} width={W} height={320} fill="#7cae5a" /><path d="M0,760 H1920" stroke={INK2} strokeWidth={6} />
      <g transform="translate(700,700)" opacity={ap(0)}><rect x={-460} y={-300} width={920} height={300} fill="#fbfbf7" stroke={INK2} strokeWidth={7} /><path d="M-500,-300 L0,-420 L500,-300 Z" fill="#fbfbf7" stroke={INK2} strokeWidth={7} />{Array.from({length: 8}, (_, i) => <rect key={i} x={-420 + i * 116} y={-300} width={36} height={300} fill="#fff" stroke={INK2} strokeWidth={4} />)}<text y={-330} textAnchor="middle" fontFamily="Lilita" fontSize={40} fill={INK2}>WHITE HOUSE</text></g>
      <g transform={`translate(1350,${800 - Math.abs(Math.sin(f * 0.15)) * 14})`}><Bird s={1.3} f={f} /></g>
      {k > d * 0.4 && <g transform={`translate(1350,520) rotate(-12) scale(${1 + 0.3 * (1 - eOut((k - d * 0.4) / 10))})`} opacity={eOut((k - d * 0.4) / 8)}><rect x={-200} y={-50} width={400} height={100} rx={10} fill="none" stroke="#2a9d5c" strokeWidth={10} /><text y={22} textAnchor="middle" fontFamily="Lilita" fontSize={62} fill="#2a9d5c">PARDONED</text></g>}</g>)}
      <Big x={700} y={160} k={k} t0={20} size={92} color="#ffd166">SINCE 1989</Big><Peek c="US" f={f} k={k} x={1780} e="cry" /></>;
  } else if (img === 'leiden') {
    const t = eIO(clamp((k - 20) / (d * 0.55)));
    body = <>{sv(<g><rect y={700} width={W} height={380} fill="#7fa7c9" /><Waves f={f} y={780} />
      {[['#b5523b', 300], ['#e9c46a', 260], ['#6d5a6e', 340], ['#2a9d8f', 280], ['#c1121f', 320], ['#b5523b', 270]].map(([c, h], i) => <g key={i} transform={`translate(${160 + i * 150},700)`}><House2 c={c as string} h={h as number} /></g>)}
      <g transform="translate(1250,700)"><rect x={-140} y={-300} width={280} height={300} fill="#c9b79c" stroke={INK2} strokeWidth={6} /><path d="M-160,-300 L0,-400 L160,-300 Z" fill="#7a5a4a" stroke={INK2} strokeWidth={6} /><rect x={-40} y={-520} width={80} height={220} fill="#c9b79c" stroke={INK2} strokeWidth={6} /><path d="M-50,-520 L0,-600 L50,-520 Z" fill="#7a5a4a" stroke={INK2} strokeWidth={5} /><path d="M-40,0 V-90 Q0,-130 40,-90 V0 Z" fill="#5a3a22" /><text y={60} textAnchor="middle" fontFamily="Lilita" fontSize={34} fill={INK2}>PIETERSKERK</text>
        {k > d * 0.6 && [0, 1, 2].map((i) => <g key={i} transform={`translate(${-60 + i * 60},-160)`} opacity={eOut((k - d * 0.6 - i * 8) / 12)}><rect x={-8} y={-40} width={16} height={40} fill="#fffaf0" stroke={INK2} strokeWidth={3} /><ellipse cy={-50} rx={7} ry={12} fill="#ffb703" /><ellipse cy={-50} rx={30} ry={30} fill="#ffd166" opacity={0.3 + 0.1 * Math.sin(f * 0.2 + i)} /></g>)}</g>
      <g transform="translate(560,180)"><rect x={-380} y={-40} width={760} height={80} rx={40} fill="#fffaf0" stroke={INK2} strokeWidth={6} /><rect x={-372} y={-32} width={744 * t} height={64} rx={32} fill="#e76f24" /><text x={-400} y={100} fontFamily="Lilita" fontSize={44} fill={INK2}>1609</text><text x={330} y={100} fontFamily="Lilita" fontSize={44} fill={INK2}>1620</text><text y={14} textAnchor="middle" fontFamily="Lilita" fontSize={40} fill={INK2}>{Math.round(t * 11)} YEARS IN LEIDEN</text></g></g>)}
      {k > d * 0.6 && <Big x={1250} y={160} k={k} t0={d * 0.6} size={64} color="#ffd166">EVERY THANKSGIVING</Big>}<Peek c="NL" f={f} k={k} x={1760} e="happy" acc={['tulip']} /></>;
  }
  return <CutFrame k={k} label={p.label} year={p.year} src={p.src || ''}>{body}</CutFrame>;
};

// ---------------------------------------------------------------- the thankful board
const NOTES: [string, string, number, number, number, string][] = [
  ['UK', 'Tea. Obviously.', 330, 430, -4, '#1d4e89'], ['MX', 'Mole & my bird!', 760, 420, 3, '#2a9d8f'], ['TR', 'Not being dinner', 1190, 435, -2, '#c1121f'],
  ['JP', 'Overtime is over', 1620, 450, 4, '#7b2cbf'], ['CA', 'Second dinner! Sorry', 340, 570, 3, '#c1121f'], ['BR', 'Music! ♪', 760, 580, -3, '#2a9d8f'],
  ['IT', 'The pie... is okay', 1190, 590, 2, '#1d4e89'], ['DE', 'The harvest', 1620, 610, -3, '#2a9d8f'], ['LR', 'MY Thanksgiving too!', 350, 730, -2, '#c1121f'],
  ['NL', 'Bicycles', 760, 750, 4, '#e76f24'], ['NL', 'Bicycles!!', 1190, 750, -4, '#e76f24'], ['NL', 'Bicycles ✎', 1620, 770, 3, '#e76f24'],
];
const BigCardScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start;
  const open = eOut(k / 34);
  const lastL = lineAt(f);
  return <AbsoluteFill style={{overflow: 'hidden', background: 'linear-gradient(180deg,#9a4a1c,#4a1e08)'}}>
    <svg style={{position: 'absolute', inset: 0}} width={W} height={H}><Leaves f={f} n={40} w={W} h={H} sp={1} size={1.4} /></svg>
    <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>
      <g transform={`translate(960,${lerp(1300, 600, open)}) rotate(${lerp(8, -1.5, open)})`}>
        <rect x={-860} y={-340} width={1720} height={690} rx={30} fill="#c8935a" stroke={INK} strokeWidth={10} />
        <rect x={-830} y={-310} width={1660} height={630} rx={20} fill="#d9a86c" stroke="#8a5a2b" strokeWidth={6} />
        {Array.from({length: 40}, (_, i) => <circle key={i} cx={-800 + hash(i) * 1600} cy={-290 + hash(i * 3) * 580} r={4} fill="#a87a45" />)}
        <text y={-225} textAnchor="middle" fontFamily="Lilita" fontSize={84} fill="#fff8e8" stroke={INK} strokeWidth={5} paintOrder="stroke">WE ARE THANKFUL FOR...</text>
      </g>
    </svg>
    {['UK', 'MX', 'TR', 'JP', 'CA', 'BR', 'IT', 'DE', 'KR', 'LR', 'FR', 'IN'].map((c, i) => <div key={c} style={{position: 'absolute', left: 170 + i * 140 - 22, top: lerp(1200, 140, eOut((k - 10 - i * 3) / 30)) - 22, width: 88, height: 88}}><Ball c={c} r={40} e="laugh" t={f + i * 7} look={0} blinkSeed={i} rot={Math.sin(f * 0.04 + i) * 4} acc={ACC[c]} /></div>)}
    {NOTES.map(([c, txt, x, y, rot, col], i) => { const u = eOut((k - 30 - i * 7) / 14); const yy = y - 600 + lerp(1300, 600, open); return <div key={i} style={{position: 'absolute', left: x, top: yy, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${0.8 + 0.2 * u})`, opacity: u, display: 'flex', alignItems: 'center', gap: 10, padding: '10px 20px', background: '#fff8e8', border: `4px solid ${INK}`, borderRadius: 10, boxShadow: '0 6px 0 rgba(0,0,0,.3)', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 32, color: col, whiteSpace: 'nowrap'}}><FlagDot c={c} s={38} />{txt}</div>; })}
    <Char a={{c: 'US', x: 200, y: 960, r: 120, e: lastL && lastL.spk === 'US' ? 'laugh' : 'happy', look: 1, lookY: -0.4}} f={f} />
    <Char a={{c: 'NL', x: 1720, y: 965, r: 118, e: lastL && lastL.spk === 'NL' ? 'happy' : 'calm', look: -1, lookY: -0.3}} f={f} ex={{acc: ['tulip']}} />
    {lastL && lastL.start >= s.start && (lastL.spk === 'US' || lastL.spk === 'NL') && <Bubble l={lastL} f={f} x={lastL.spk === 'US' ? 260 : 1660} y={800} />}
    <Narration f={f} />
  </AbsoluteFill>;
};

const QuestionScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start;
  return <AbsoluteFill style={{overflow: 'hidden', background: 'radial-gradient(ellipse at 50% 40%, #c2581c, #4a1e08)'}}>
    <svg style={{position: 'absolute', inset: 0}} width={W} height={H}><Leaves f={f} n={50} w={W} h={H} sp={1.2} size={1.5} /></svg>
    <div style={{position: 'absolute', left: 0, right: 0, top: 190, textAlign: 'center', opacity: eOut(k / 8), transform: `scale(${0.9 + 0.1 * eOut(k / 14)})`, fontFamily: 'Lilita', fontSize: 100, lineHeight: 1.08, color: '#ffd166', WebkitTextStroke: `4px ${INK}`, textShadow: `0 8px 0 ${INK}`}}>WHICH COUNTRY WOULD YOU<br />INVITE TO THANKSGIVING FIRST?</div>
    {['NL', 'US', 'UK', 'MX', 'TR', 'CA', 'JP', 'BR'].map((c, i) => <Char key={c} a={{c, x: 250 + i * 203, y: 860 + (i % 2) * 24 + (1 - eOut((k - i * 3) / 18)) * 300, r: 80, e: 'laugh', look: i < 4 ? 1 : -1}} f={f + i * 13} ex={{acc: ACC[c], lively: 1}} />)}
  </AbsoluteFill>;
};

const Scene: React.FC<{s: any; f: number}> = ({s, f}) => {
  if (s.type === 'room') return <Room s={s} f={f} />;
  if (s.type === 'ext') return <Ext s={s} f={f} />;
  if (s.type === 'titlecard') return <TitleCard s={s} f={f} />;
  if (s.type === 'msgs') return <Msgs s={s} f={f} />;
  if (s.type === 'storm') return <Storm s={s} f={f} />;
  if (s.type === 'porch') return <Porch s={s} f={f} />;
  if (s.type === 'cut') return <CutScene s={s} f={f} />;
  if (s.type === 'bigcard') return <BigCardScene s={s} f={f} />;
  if (s.type === 'question') return <QuestionScene s={s} f={f} />;
  return null;
};
const sameSet = (a: any, b: any) => a.type === 'room' && b.type === 'room';

export const ThxUSA: React.FC = () => {
  const f = useCurrentFrame();
  let i = SCENES.findIndex((s) => s.start <= f && f < s.end);
  if (i < 0) i = SCENES.length - 1;
  const s = SCENES[i];
  const prev = i > 0 ? SCENES[i - 1] : null;
  const kk = f - s.start;
  const xf = prev && kk < XF && !sameSet(prev, s);
  const u = xf ? eIO(kk / XF) : 1;
  return <AbsoluteFill style={{background: '#2a0d14'}}>
    {xf && prev && <AbsoluteFill style={{transform: `scale(${1 + u * 0.06})`, filter: `blur(${u * 6}px)`}}><Scene s={prev} f={f} /></AbsoluteFill>}
    <AbsoluteFill style={{opacity: u, transform: xf ? `scale(${1.06 - u * 0.06})` : undefined}}><Scene s={s} f={f} /></AbsoluteFill>
    {(s.type === 'room' || s.type === 'ext') && <Narration f={f} />}
    {s.type === 'cut' && <Narration f={f} bottom={122} />}
    {s.type === 'room' && <Shout f={f} />}
    <CTA f={f} />
  </AbsoluteFill>;
};
