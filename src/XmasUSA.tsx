// "Nobody Came to America's Christmas Dinner... Except One Country" - countryballs, 1080p60
import React from 'react';
import {AbsoluteFill, staticFile, useCurrentFrame, delayRender, continueRender} from 'remotion';
import {Ball, Expr, FlagDot, Flag, INK} from './XmasChars';
import {TL, W, H, clamp, eOut, eIO, back, lerp, hash, NAME, CROWD, ACC, LINES, SCENES, lineAt, amp, optAt, linesIn, Char, Bubble, Narration, Shout, CTA, Snow, sty} from './XmasCore';
import {Room, HUD} from './XmasRoom';

const fh = delayRender('xmas-fonts');
Promise.all([
  new FontFace('Lilita', `url(${staticFile('lilita.woff2')})`).load(),
  new FontFace('Fredoka', `url(${staticFile('fredoka700.woff2')})`, {weight: '700'}).load(),
  new FontFace('Fredoka', `url(${staticFile('fredoka600.woff2')})`, {weight: '600'}).load(),
]).then((fs) => { fs.forEach((f) => document.fonts.add(f)); continueRender(fh); }).catch(() => continueRender(fh));

export const XMAS_FRAMES = TL.total as number;
const XF = 14;

// ---------------------------------------------------------------- exterior: the house in the snow
const House: React.FC<{f: number; storm: number; flick: number}> = ({f, storm, flick}) => <g>
  <rect x={-330} y={-360} width={660} height={360} fill="#e8d9c0" stroke={INK} strokeWidth={7} />
  {Array.from({length: 9}, (_, i) => <line key={i} x1={-330} y1={-320 + i * 40} x2={330} y2={-320 + i * 40} stroke="#d2c2a6" strokeWidth={3} />)}
  <path d="M-380,-350 L0,-600 L380,-350 Z" fill="#8e2a2a" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
  <path d="M-380,-350 L0,-600 L380,-350 L340,-330 Q0,-560 -340,-330 Z" fill="#f7fbff" stroke="#b8c7dc" strokeWidth={4} />
  <rect x={170} y={-590} width={70} height={140} fill="#7a4a3a" stroke={INK} strokeWidth={6} /><rect x={160} y={-600} width={90} height={22} fill="#f7fbff" stroke="#b8c7dc" strokeWidth={3} />
  {[0, 1, 2, 3].map((i) => { const ph = ((f * 0.8 + i * 40) % 160) / 160; return <circle key={i} cx={205 + ph * 120 * (1 + storm * 2) + Math.sin(f * 0.05 + i) * 10} cy={-620 - ph * 220} r={22 + ph * 40} fill="#dfe6ef" opacity={(1 - ph) * 0.55} />; })}
  {/* roof lights */}
  {Array.from({length: 24}, (_, i) => { const u = i / 23; const x = lerp(-370, 370, u); const y = -350 - (1 - Math.abs(u - 0.5) * 2) * 250 + 8; const on = flick ? 0 : 0.5 + 0.5 * Math.sin(f * 0.1 + i * 1.9); const col = ['#ff595e', '#ffca3a', '#8ac926', '#1982c4'][i % 4]; return <g key={i}><circle cx={x} cy={y} r={20} fill={col} opacity={on * 0.3} /><circle cx={x} cy={y} r={8} fill={col} opacity={0.4 + 0.6 * on} /></g>; })}
  {/* windows */}
  {[[-250, -280], [120, -280]].map(([x, y], i) => <g key={i}><rect x={x} y={y} width={150} height={130} fill={flick ? '#3a3020' : '#ffd27a'} stroke={INK} strokeWidth={6} /><rect x={x} y={y} width={150} height={130} fill="#ffb347" opacity={flick ? 0 : 0.25 + 0.08 * Math.sin(f * 0.2 + i)} /><line x1={x + 75} y1={y} x2={x + 75} y2={y + 130} stroke={INK} strokeWidth={4} /><line x1={x} y1={y + 65} x2={x + 150} y2={y + 65} stroke={INK} strokeWidth={4} /><rect x={x - 10} y={y + 128} width={170} height={16} fill="#f7fbff" stroke="#b8c7dc" strokeWidth={3} /></g>)}
  <rect x={-60} y={-200} width={120} height={200} fill="#2f5d3a" stroke={INK} strokeWidth={6} /><circle cx={0} cy={-150} r={34} fill="none" stroke="#1f7a43" strokeWidth={14} /><circle cx={44} cy={-100} r={7} fill="#d4a24a" />
  <path d="M-90,0 h180 l20,24 h-220 Z" fill="#cfd8e3" stroke={INK} strokeWidth={4} />
</g>;
const Ext: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start, d = s.end - s.start, storm = s.p.tod === 'storm' ? 1 : 0;
  const z = 1 + 0.14 * eIO(k / Math.max(1, d));
  const flick = storm && (Math.floor(k / 7) % 9 === 3 || Math.floor(k / 7) % 13 === 5) ? 1 : 0;
  const sky1 = storm ? '#0e1430' : '#24305e', sky2 = storm ? '#2a3354' : '#d98c6a';
  return <AbsoluteFill style={{overflow: 'hidden', background: sky1}}>
    <div style={{position: 'absolute', inset: 0, transform: `scale(${z})`, transformOrigin: '50% 62%'}}>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs><linearGradient id="exsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={sky1} /><stop offset="1" stopColor={sky2} /></linearGradient></defs>
        <rect width={W} height={H} fill="url(#exsky)" />
        {!storm && Array.from({length: 40}, (_, i) => <circle key={i} cx={hash(i * 3) * W} cy={hash(i * 5) * 420} r={1.5 + hash(i) * 2} fill="#fff" opacity={0.4 + 0.5 * Math.abs(Math.sin(f * 0.04 + i))} />)}
        {!storm && <circle cx={1560} cy={170} r={70} fill="#f6f1d5" />}
        <path d="M0,640 Q300,560 640,620 T1300,600 T1920,630 V1080 H0 Z" fill={storm ? '#9aa6bd' : '#c9d6ea'} />
        {Array.from({length: 9}, (_, i) => { const x = 60 + i * 230 + (i > 3 ? 260 : 0); if (x > 1900) return null; const sw = storm ? Math.sin(f * 0.08 + i) * 6 : 0; return <g key={i} transform={`translate(${x},${640 + (i % 2) * 20}) rotate(${sw})`}><path d="M0,-200 L70,-40 L40,-40 L90,40 L-90,40 L-40,-40 L-70,-40 Z" fill={storm ? '#2c4a3c' : '#2f5d46'} /><path d="M0,-200 L40,-110 L-40,-110 Z" fill="#f7fbff" opacity={0.9} /></g>; })}
        <path d="M0,820 Q480,760 960,800 T1920,790 V1080 H0 Z" fill="#f4f8fc" />
        <g transform="translate(960,850)"><House f={f} storm={storm} flick={flick} /></g>
        <g transform="translate(1460,880)"><circle cy={-40} r={60} fill="#fff" stroke="#b8c7dc" strokeWidth={5} /><circle cy={-140} r={42} fill="#fff" stroke="#b8c7dc" strokeWidth={5} /><circle cx={-14} cy={-150} r={5} fill={INK} /><circle cx={14} cy={-150} r={5} fill={INK} /><path d="M0,-140 l30,8 l-30,6 Z" fill="#fb8500" /><path d="M-40,-110 q40,20 80,0" stroke="#c1121f" strokeWidth={12} fill="none" /></g>
        <g transform="translate(470,880)"><rect x={-6} y={-130} width={12} height={130} fill="#5a3a1e" /><rect x={-50} y={-190} width={100} height={64} rx={30} fill="#1d4e89" stroke={INK} strokeWidth={5} /><text y={-148} textAnchor="middle" fontFamily="Lilita" fontSize={28} fill="#fff">USA</text></g>
        <Snow f={f} n={storm ? 260 : 110} w={W} h={H} sp={storm ? 5 : 1.4} wind={storm ? 4 : 0.5} size={storm ? 1.3 : 1.1} />
        {storm && Array.from({length: 14}, (_, i) => { const x = ((hash(i) * W * 1.4 + f * 40) % (W * 1.4)) - 200; const y = hash(i * 7) * H; return <line key={i} x1={x} y1={y} x2={x + 260} y2={y + 30} stroke="#fff" strokeWidth={3} opacity={0.25} />; })}
      </svg>
    </div>
    {storm > 0 && <AbsoluteFill style={{background: `rgba(10,16,40,${flick ? 0.35 : 0.15})`}} />}
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 60%, rgba(0,0,0,0) 45%, rgba(5,5,20,.5) 100%)'}} />
    {s.p.title && <div style={{position: 'absolute', left: 0, right: 0, top: 70, display: 'flex', justifyContent: 'center', transform: `translateY(${(1 - eOut(k / 18)) * -120}px)`}}>
      <div style={{padding: '14px 40px', borderRadius: 18, background: 'rgba(255,253,246,.95)', border: `5px solid ${INK}`, fontFamily: 'Lilita', fontSize: 58, color: '#c1121f', boxShadow: '0 10px 0 rgba(0,0,0,.35)'}}>❄ {s.p.title} ❄</div>
    </div>}
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- title card ("NOBODY CAME... EXCEPT ONE")
const TitleCard: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start;
  return <AbsoluteFill style={{overflow: 'hidden'}}>
    <AbsoluteFill style={{filter: 'blur(14px) saturate(.7) brightness(.75)', transform: 'scale(1.1)'}}><Room s={SCENES[0]} f={SCENES[0].end - 2} /></AbsoluteFill>
    <Snow f={f} n={60} w={W} h={H} sp={1.2} wind={0.4} />
    <div style={{position: 'absolute', left: 460, top: 330, width: 1000, padding: '40px 0 46px', borderRadius: 30, background: 'rgba(255,255,255,.22)', border: '3px solid rgba(255,255,255,.55)', backdropFilter: 'blur(6px)', boxShadow: '0 30px 80px rgba(0,0,0,.4)', textAlign: 'center', transform: `scale(${back(k / 14)})`}}>
      <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 58, color: '#fff', letterSpacing: 6, textShadow: '0 3px 0 rgba(0,0,0,.3)'}}>NOBODY CAME...</div>
      <div style={{fontFamily: 'Lilita', fontSize: 132, lineHeight: 1.05, color: '#ffd166', WebkitTextStroke: `5px ${INK}`, textShadow: `0 10px 0 ${INK}`, transform: `scale(${back((k - 34) / 14)})`}}>EXCEPT ONE</div>
    </div>
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- text messages montage
const Msgs: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start;
  const texts: [string, string][] = TL.texts;
  const swe = LINES.find((l) => l.o.sweden && l.start >= s.start && l.start < s.end);
  const sk = swe ? f - swe.start : -1;
  const ang = LINES.find((l) => l.spk === 'US' && l.start >= s.start && l.start < s.end);
  const eUS: Expr = ang && f >= ang.start ? 'angry' : k > 60 ? 'sad' : 'normal';
  const nShown = Math.min(texts.length, Math.max(0, Math.floor((k - 50) / 42) + 1));
  const lastL = lineAt(f);
  return <AbsoluteFill style={{overflow: 'hidden', background: 'radial-gradient(ellipse at 40% 50%, #6b1f2b, #2a0d14)'}}>
    <svg width={W} height={H} style={{position: 'absolute'}}>{Array.from({length: 26}, (_, i) => <circle key={i} cx={hash(i * 3) * W} cy={hash(i * 7) * H} r={30 + hash(i) * 70} fill={['#ffd166', '#ff595e', '#8ac926', '#1982c4'][i % 4]} opacity={0.12 + 0.06 * Math.sin(f * 0.05 + i)} />)}<Snow f={f} n={40} w={W} h={H} sp={0.8} op={0.4} /></svg>
    <div style={{position: 'absolute', left: 700, top: 60, width: 520, height: 960, borderRadius: 64, background: '#111', border: `8px solid ${INK}`, boxShadow: '0 40px 80px rgba(0,0,0,.5)', transform: `translateY(${(1 - eOut(k / 20)) * 600}px) rotate(${-2 + Math.sin(f * 0.03)}deg)`}}>
      <div style={{position: 'absolute', left: 16, top: 16, right: 16, bottom: 16, borderRadius: 50, background: '#f2f2f7', overflow: 'hidden'}}>
        <div style={{height: 96, background: '#fff', borderBottom: '2px solid #ddd', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, fontFamily: 'Fredoka', fontWeight: 700, fontSize: 30, color: INK}}><FlagDot c="US" s={44} />Christmas Dinner 🎄 (195)</div>
        {texts.map(([c, t], i) => { const u = back((k - 50 - i * 42) / 12); if (i >= nShown) return null; const big = c === 'SE' && sk >= 0; return <div key={c} style={{margin: '18px 18px 0', display: 'flex', gap: 12, alignItems: 'flex-start', transform: `scale(${u * (big ? 1.06 : 1)})`, transformOrigin: 'left center'}}>
          <FlagDot c={c} s={52} />
          <div style={{background: big ? '#fff3b0' : '#fff', borderRadius: 22, padding: '10px 18px', border: big ? `4px solid ${INK}` : '2px solid #e2e2e2', maxWidth: 360}}>
            <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 20, color: '#8e8e93'}}>{NAME[c]}</div>
            <div style={{fontFamily: 'Fredoka', fontWeight: 600, fontSize: 27, color: INK, lineHeight: 1.18}}>{t}</div>
          </div>
        </div>; })}
      </div>
    </div>
    {texts.map(([c], i) => { const kk = k - 50 - i * 42; if (kk < 0 || kk > 30) return null; return <div key={'n' + c} style={{position: 'absolute', left: 1240, top: 180 + i * 60, fontFamily: 'Lilita', fontSize: 54, color: '#ff4d4d', WebkitTextStroke: `3px ${INK}`, opacity: 1 - kk / 30, transform: `translateY(${-kk * 2}px)`}}>✘ CANCELLED</div>; })}
    {sk >= 0 && swe && f < swe.end + 30 && <div style={{position: 'absolute', left: 1300, top: 400, transform: `scale(${back(sk / 14)}) rotate(4deg)`}}>
      <svg width={460} height={380} viewBox="0 0 460 380"><rect x={20} y={20} width={420} height={290} rx={26} fill="#3a3a4a" stroke={INK} strokeWidth={8} /><rect x={46} y={46} width={368} height={238} rx={14} fill="#7ec8f2" /><path d="M46,230 Q200,190 414,240 V284 H46 Z" fill="#8ac926" /><circle cx={330} cy={110} r={34} fill="#ffd166" /><text x={230} y={160} textAnchor="middle" fontFamily="Lilita" fontSize={66} fill="#fff" stroke={INK} strokeWidth={5} paintOrder="stroke">15:00</text><path d="M180,310 L160,360 M280,310 L300,360" stroke={INK} strokeWidth={10} /><g transform="translate(60,60)"><svg width={70} height={44} viewBox="0 0 70 44"><Flag c="SE" w={70} h={44} /></svg></g><text x={230} y={250} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={28} fill={INK}>SINCE 1959</text></svg>
    </div>}
    <Char a={{c: 'US', x: 330, y: 850, r: 130, e: eUS, look: 1, lookY: -0.3}} f={f} />
    {lastL && lastL.spk === 'US' && lastL.start >= s.start && <Bubble l={lastL} f={f} x={330} y={690} />}
    <Narration f={f} />
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- the trek: Germany carries the tree through the blizzard
const Storm: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start, s0 = s.start, s1 = s.end;
  const tr = optAt(f, 'trek', s0, s1); const st = (tr.v as number) || 1; const tk = f - (tr.at > 0 ? tr.at : s0);
  const z = st === 1 ? lerp(0.75, 0.9, eIO(k / 300)) : st === 2 ? lerp(1.1, 1.2, eIO(tk / 300)) : lerp(1.4, 1.5, eIO(tk / 300));
  const walk = f * 2.2;
  const gust = Math.max(0, Math.sin(f * 0.045)) ** 6;
  const step = Math.abs(Math.sin(f * 0.16));
  const dx = 900 - gust * 40, dy = 830 - step * 14;
  const lastL = lineAt(f);
  return <AbsoluteFill style={{overflow: 'hidden', background: '#0b1026'}}>
    <div style={{position: 'absolute', inset: 0, transform: `scale(${z})`, transformOrigin: `${dx}px 700px`}}>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs><linearGradient id="stsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0b1026" /><stop offset="1" stopColor="#3b4a72" /></linearGradient><radialGradient id="lampg" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#ffe8a3" stopOpacity="0.55" /><stop offset="1" stopColor="#ffe8a3" stopOpacity="0" /></radialGradient></defs>
        <rect width={W} height={H} fill="url(#stsky)" />
        {/* far houses with lights (parallax) */}
        <g transform={`translate(${-(walk * 0.2) % 700},0)`}>{Array.from({length: 6}, (_, i) => <g key={i} transform={`translate(${i * 700 + 200},620)`}><rect x={0} y={-140} width={200} height={140} fill="#232c4a" /><path d="M-20,-140 L100,-220 L220,-140 Z" fill="#dfe6f2" /><rect x={30} y={-100} width={40} height={40} fill="#ffd27a" opacity={0.8} /><rect x={130} y={-100} width={40} height={40} fill="#ffd27a" opacity={0.8} /></g>)}</g>
        <path d="M0,700 Q480,660 960,690 T1920,680 V1080 H0 Z" fill="#c9d3e6" />
        {/* lamp posts */}
        <g transform={`translate(${-(walk * 0.7) % 900},0)`}>{Array.from({length: 4}, (_, i) => <g key={i} transform={`translate(${i * 900 + 300},760)`}><rect x={-7} y={-380} width={14} height={380} fill="#2b2f45" /><path d="M-30,-380 h60 l-10,-40 h-40 Z" fill="#2b2f45" /><circle cy={-370} r={16} fill="#ffe8a3" /><ellipse cy={-200} rx={220} ry={260} fill="url(#lampg)" /></g>)}</g>
        <rect y={800} width={W} height={280} fill="#e9eef7" />
        <g transform={`translate(${-(walk) % 260},0)`}>{Array.from({length: 10}, (_, i) => <ellipse key={i} cx={i * 260 + 120} cy={900 + (i % 2) * 30} rx={22} ry={9} fill="#b8c7dc" />)}</g>
        {/* sign */}
        {st === 3 && <g transform={`translate(${lerp(2100, 1500, eOut(tk / 120))},760) rotate(-4)`}><rect x={-6} y={-200} width={12} height={200} fill="#5a3a1e" /><rect x={-150} y={-250} width={300} height={90} rx={10} fill="#1d6b3a" stroke="#fff" strokeWidth={6} /><text y={-192} textAnchor="middle" fontFamily="Lilita" fontSize={44} fill="#fff">USA → 0.5 mi</text></g>}
      </svg>
      {/* Germany + the giant tree */}
      <div style={{position: 'absolute', left: dx - 620, top: dy - 640, width: 900, height: 700, transform: `rotate(${-8 - gust * 6}deg)`, transformOrigin: '620px 640px'}}>
        <svg width={900} height={700} style={{position: 'absolute', overflow: 'visible'}}><g transform="translate(380,520) rotate(-74) scale(0.95)"><g transform="translate(0,0)"><rect x={-34} y={0} width={68} height={70} fill="#6b4423" stroke={INK} strokeWidth={5} />{[[0, 520, 300], [-120, 430, 250], [-230, 340, 200], [-330, 250, 150], [-420, 160, 100]].map(([y, w, h], i) => <path key={i} d={`M${-w / 2},${y + 20} Q0,${y + 50} ${w / 2},${y + 20} L0,${y - h} Z`} fill={i % 2 ? '#1f7a43' : '#23894b'} stroke={INK} strokeWidth={6} strokeLinejoin="round" />)}{[0, -120, -230, -330].map((y, i) => <path key={'s' + i} d={`M${-200 + i * 40},${y + 4} Q0,${y + 30} ${200 - i * 40},${y + 4}`} stroke="#fff" strokeWidth={14} fill="none" strokeLinecap="round" opacity={0.9} />)}</g></g>
          <path d="M520,560 Q540,520 600,500" stroke="#8a5a2b" strokeWidth={10} fill="none" /></svg>
      </div>
      <Char a={{c: 'DE', x: dx, y: dy, r: 118, e: (lastL && lastL.spk === 'DE' && f < lastL.end + 10 ? (st === 3 ? 'angry' : 'calm') : 'smug') as Expr, look: 1, lookY: 0.2}} f={f} ex={{rot: -10 - gust * 8, acc: ['scarf', 'beanie', 'snowcap']}} />
      {/* footprints trail */}
      <svg width={W} height={H} style={{position: 'absolute', pointerEvents: 'none'}}>{Array.from({length: 7}, (_, i) => <ellipse key={i} cx={dx - 120 - i * 110 - (walk % 110)} cy={dy + 120 + (i % 2) * 18} rx={26} ry={10} fill="#a9b8cf" opacity={1 - i * 0.12} />)}</svg>
    </div>
    <svg width={W} height={H} style={{position: 'absolute'}}><Snow f={f} n={320} w={W} h={H} sp={6} wind={-5 - gust * 6} size={1.4} />{Array.from({length: 18}, (_, i) => { const x = W - (((hash(i) * W * 1.5 + f * (50 + gust * 40)) % (W * 1.5))); const y = hash(i * 7) * H; return <line key={i} x1={x} y1={y} x2={x + 300} y2={y - 20} stroke="#fff" strokeWidth={3} opacity={0.25 + gust * 0.3} />; })}</svg>
    <AbsoluteFill style={{background: `rgba(220,230,255,${0.08 + gust * 0.18})`}} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 60%, rgba(0,0,0,0) 35%, rgba(0,0,15,.6) 100%)'}} />
    {k < 150 && <div style={{position: 'absolute', left: 50, bottom: 50, padding: '12px 26px', borderRadius: 14, background: 'rgba(10,16,40,.85)', fontFamily: 'Lilita', fontSize: 40, color: '#a0e7ff', letterSpacing: 2, transform: `translateY(${(1 - eOut(k / 20)) * 80}px)`}}>MEANWHILE · IN THE BLIZZARD</div>}
    <div style={{position: 'absolute', right: 40, top: 40, padding: '10px 22px', borderRadius: 14, background: 'rgba(255,255,255,.9)', border: `4px solid ${INK}`, fontFamily: 'Lilita', fontSize: 34, color: INK}}>🌬 WIND {Math.round(60 + gust * 25)} km/h</div>
    {lastL && lastL.spk === 'DE' && lastL.start >= s0 && <Bubble l={lastL} f={f} x={(dx - 960) * z + 960} y={(dy - 140 - 700) * z + 700} />}
    <Narration f={f} />
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- porch: the door opens
const Porch: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start;
  const op = eOut((k - 10) / 40);
  const lastL = lineAt(f);
  const deSpk = lastL && lastL.spk === 'DE' && f < lastL.end + 10;
  const usL = lastL && lastL.spk === 'US' && lastL.start >= s.start ? lastL : null;
  const eUS: Expr = usL ? (usL.o.expr || 'shock') : k < 120 ? 'shock' : 'cry';
  const z = 1 + 0.05 * clamp(k / 600);
  return <AbsoluteFill style={{overflow: 'hidden', background: '#0e1630'}}>
    <div style={{position: 'absolute', inset: 0, transform: `scale(${z})`}}>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs><radialGradient id="spill" cx="0.3" cy="0.6" r="0.6"><stop offset="0" stopColor="#ffcf7a" stopOpacity="0.75" /><stop offset="1" stopColor="#ffcf7a" stopOpacity="0" /></radialGradient></defs>
        <rect width={W} height={H} fill="#16204a" />
        <rect x={0} y={0} width={900} height={880} fill="#e8d9c0" stroke={INK} strokeWidth={6} />
        {Array.from({length: 20}, (_, i) => <line key={i} x1={0} y1={40 + i * 44} x2={900} y2={40 + i * 44} stroke="#d2c2a6" strokeWidth={3} />)}
        <rect x={300} y={140} width={420} height={740} fill="#ffcf7a" stroke={INK} strokeWidth={8} />
        <rect x={300} y={140} width={420} height={740} fill="#ffb347" opacity={0.3 + 0.08 * Math.sin(f * 0.2)} />
        <g transform={`translate(300,140) scale(${1 - op * 0.85},1)`}><rect width={420} height={740} fill="#2f5d3a" stroke={INK} strokeWidth={6} /><g transform="translate(210,210)"><circle r={90} fill="none" stroke="#1f7a43" strokeWidth={34} />{Array.from({length: 8}, (_, i) => <circle key={i} cx={Math.cos(i * 0.8) * 90} cy={Math.sin(i * 0.8) * 90} r={10} fill="#e63946" />)}</g></g>
        <path d="M0,880 H1920 V1080 H0 Z" fill="#7a5230" />{Array.from({length: 12}, (_, i) => <line key={i} x1={0} y1={900 + i * 16} x2={1920} y2={900 + i * 16} stroke="#5e3d22" strokeWidth={3} />)}
        <ellipse cx={600} cy={950} rx={700 * op} ry={150 * op} fill="url(#spill)" />
        <rect x={1000} y={0} width={920} height={880} fill="#1b2650" />
        <path d="M1000,700 Q1400,640 1920,690 V880 H1000 Z" fill="#dfe6f2" />
        {Array.from({length: 6}, (_, i) => <ellipse key={i} cx={1300 + i * 110} cy={860 + (i % 2) * 14} rx={24} ry={9} fill="#a9b8cf" />)}
        <rect x={1060} y={880} width={360} height={40} rx={8} fill="#8e2a2a" stroke={INK} strokeWidth={4} /><text x={1240} y={910} textAnchor="middle" fontFamily="Lilita" fontSize={26} fill="#fff">WELCOME</text>
        {/* the giant tree leaning against the porch */}
        <g transform="translate(1600,980) rotate(8) scale(1.25)">{[[0, 520, 300], [-120, 430, 250], [-230, 340, 200], [-330, 250, 150], [-420, 160, 100]].map(([y, w, h], i) => <path key={i} d={`M${-w / 2},${y + 20} Q0,${y + 50} ${w / 2},${y + 20} L0,${y - h} Z`} fill={i % 2 ? '#1f7a43' : '#23894b'} stroke={INK} strokeWidth={6} strokeLinejoin="round" />)}{[0, -120, -230, -330].map((y, i) => <path key={'s' + i} d={`M${-200 + i * 40},${y + 4} Q0,${y + 30} ${200 - i * 40},${y + 4}`} stroke="#fff" strokeWidth={14} fill="none" strokeLinecap="round" />)}</g>
        <Snow f={f} n={120} w={W} h={H} sp={2.5} wind={-1.2} />
      </svg>
      <Char a={{c: 'US', x: 520, y: 760, r: 128, e: eUS, look: 1}} f={f} ex={{dy: (1 - op) * 30}} />
      <Char a={{c: 'DE', x: 1250, y: 770, r: 132, e: (deSpk ? 'happy' : 'calm') as Expr, look: -1}} f={f} ex={{acc: ['scarf', 'beanie', 'snowcap'], rot: -4}} />
    </div>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 40% 60%, rgba(0,0,0,0) 40%, rgba(0,0,20,.5) 100%)'}} />
    {lastL && lastL.start >= s.start && (lastL.spk === 'DE' || lastL.spk === 'US') && <Bubble l={lastL} f={f} x={((lastL.spk === 'DE' ? 1250 : 520) - 960) * z + 960} y={((lastL.spk === 'DE' ? 770 : 760) - 160 - 540) * z + 540} />}
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- fact cutaways (beige illustrated + REAL FACT tag)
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
const MiniTree: React.FC<{s?: number}> = ({s = 1}) => <g transform={`scale(${s})`}><rect x={-14} y={0} width={28} height={30} fill="#8a5a2b" stroke={INK2} strokeWidth={4} />{[[0, 200, 120], [-70, 160, 100], [-130, 110, 80]].map(([y, w, h], i) => <path key={i} d={`M${-w / 2},${y} L0,${y - h} L${w / 2},${y} Z`} fill="#4f7a3a" stroke={INK2} strokeWidth={5} strokeLinejoin="round" />)}<path d="M0,-232 l8,18 l20,2 l-15,13 l5,20 l-18,-10 l-18,10 l5,-20 l-15,-13 l20,-2 Z" fill="#e0b33c" stroke={INK2} strokeWidth={3} /></g>;

const CutScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start, d = s.end - s.start, p = s.p, u = k / Math.max(1, d);
  const cam = `scale(${1.02 + 0.06 * u}) translate(${-20 * u}px,0)`;
  let body: any = null;
  const img = p.img;
  if (img === 'crackers') {
    const pull = eIO((k - 30) / 60); const bang = k > 90 && k < 120;
    body = <><svg style={{position: 'absolute', inset: 0, transform: cam}} width={W} height={H}>
      <g transform="translate(760,470)">
        <g transform={`translate(${-pull * 90},0) rotate(${-pull * 6})`}><rect x={-330} y={-60} width={300} height={120} rx={20} fill="#c1121f" stroke={INK2} strokeWidth={7} /><path d="M-330,-60 l-70,-30 v180 l70,-30" fill="#ffd166" stroke={INK2} strokeWidth={6} /><path d="M-280,-60 v120 M-120,-60 v120" stroke="#ffd166" strokeWidth={10} /></g>
        <g transform={`translate(${pull * 90},0) rotate(${pull * 6})`}><rect x={30} y={-60} width={300} height={120} rx={20} fill="#c1121f" stroke={INK2} strokeWidth={7} /><path d="M330,-60 l70,-30 v180 l-70,-30" fill="#ffd166" stroke={INK2} strokeWidth={6} /><path d="M280,-60 v120 M120,-60 v120" stroke="#ffd166" strokeWidth={10} /></g>
        {k > 90 && <g transform={`translate(0,${-eOut((k - 90) / 30) * 200})`}><g transform={`rotate(${(k - 90) * 3})`}><path d="M-70,20 L-70,-30 L-35,-5 L0,-40 L35,-5 L70,-30 L70,20 Z" fill="#ffd166" stroke={INK2} strokeWidth={5} /></g></g>}
        {k > 95 && <g transform={`translate(${eOut((k - 95) / 30) * 260},${-eOut((k - 95) / 30) * 120}) rotate(${(k - 95) * -2})`}><rect x={-80} y={-26} width={160} height={52} fill="#fffaf0" stroke={INK2} strokeWidth={4} /><text y={8} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={20} fill={INK2}>JOKE INSIDE</text></g>}
        {k > 100 && <g transform={`translate(${-eOut((k - 100) / 30) * 280},${-eOut((k - 100) / 30) * 60})`}><circle r={26} fill="#118ab2" stroke={INK2} strokeWidth={4} /><text y={8} textAnchor="middle" fontFamily="Lilita" fontSize={22} fill="#fff">TOY</text></g>}
      </g>
    </svg>{bang && <Big x={760} y={300} k={k} t0={90} size={150} color="#ffd166">BANG!</Big>}<Big x={760} y={800} k={k} t0={140} size={66} color="#f6e7c1">CROWN · TOY · JOKE</Big><Peek c="UK" f={f} k={k} x={1660} /></>;
  } else if (img === 'poinsettia') {
    const lu = eOut((k - 150) / 90);
    body = <><svg style={{position: 'absolute', inset: 0, transform: cam}} width={W} height={H}>
      <g transform={`translate(520,470) rotate(${Math.sin(f * 0.03) * 3}) scale(${back(k / 20)})`}>{Array.from({length: 9}, (_, i) => { const a = (i * 2 * Math.PI) / 9; return <path key={i} d={`M0,0 Q${Math.cos(a - 0.35) * 120},${Math.sin(a - 0.35) * 120} ${Math.cos(a) * 230},${Math.sin(a) * 230} Q${Math.cos(a + 0.35) * 120},${Math.sin(a + 0.35) * 120} 0,0 Z`} fill={i % 2 ? '#c1121f' : '#d62828'} stroke={INK2} strokeWidth={6} />; })}{Array.from({length: 5}, (_, i) => <circle key={i} cx={Math.cos(i * 1.3) * 18} cy={Math.sin(i * 1.3) * 18} r={14} fill="#e0b33c" stroke={INK2} strokeWidth={3} />)}</g>
      <path d="M1000,520 Q1200,380 1420,520" stroke="#c1121f" strokeWidth={10} fill="none" strokeDasharray="600" strokeDashoffset={600 * (1 - lu)} />
      <g opacity={eOut((k - 60) / 30)}><FlagPole c="MX" x={940} y={560} w={150} f={f} /></g><g opacity={lu}><FlagPole c="US" x={1400} y={560} w={150} f={f} /></g>
      <g transform="translate(1200,330)" opacity={lu}><rect x={-230} y={-44} width={460} height={88} rx={16} fill="#fffaf0" stroke={INK2} strokeWidth={5} /><text y={14} textAnchor="middle" fontFamily="Lilita" fontSize={46} fill="#c1121f">"POINSETTIA"</text></g>
    </svg><Big x={520} y={830} k={k} t0={20} size={64} color="#ffd166">FLOR DE NOCHEBUENA</Big><Peek c="MX" f={f} k={k} x={1700} /></>;
  } else if (img === 'kfc') {
    const yr = 1974;
    body = <><svg style={{position: 'absolute', inset: 0, transform: cam}} width={W} height={H}>
      <rect y={760} width={W} height={320} fill="#d8c9a6" />
      <g transform="translate(1250,760)"><rect x={-260} y={-460} width={520} height={460} fill="#f7f1e3" stroke={INK2} strokeWidth={8} />{Array.from({length: 8}, (_, i) => <rect key={i} x={-260 + i * 65} y={-460} width={33} height={110} fill="#c1121f" />)}<rect x={-260} y={-350} width={520} height={10} fill={INK2} /><text y={-270} textAnchor="middle" fontFamily="Lilita" fontSize={58} fill="#c1121f">FRIED CHICKEN</text><rect x={-90} y={-200} width={180} height={200} fill="#8a6a4a" stroke={INK2} strokeWidth={6} /></g>
      {Array.from({length: 9}, (_, i) => <g key={i} transform={`translate(${880 - i * 95},${700 + Math.sin(f * 0.12 + i) * 4})`}><circle r={40} fill="#fff" stroke={INK2} strokeWidth={5} /><circle r={15} fill="#BC002D" /></g>)}
      <g transform={`translate(360,380) rotate(${Math.sin(f * 0.06) * 4})`}><path d="M-110,-110 H110 L90,130 H-90 Z" fill="#fffaf0" stroke={INK2} strokeWidth={8} />{[-80, -40, 0, 40, 80].map((x, i) => <path key={i} d={`M${x - 14},-110 L${x * 0.82 - 12},130 H${x * 0.82 + 12} L${x + 14},-110 Z`} fill="#c1121f" opacity={i % 2 ? 0 : 1} />)}{[-60, 0, 60].map((x) => <ellipse key={x} cx={x} cy={-130} rx={50} ry={36} fill="#c8742c" stroke={INK2} strokeWidth={5} />)}</g>
    </svg><Big x={1260} y={170} k={k} t0={110} size={96} color="#ffd166">SINCE {yr}</Big><Peek c="JP" f={f} k={k} x={1740} /></>;
  } else if (img === 'panettone') {
    body = <><svg style={{position: 'absolute', inset: 0, transform: cam}} width={W} height={H}>
      <g transform={`translate(700,560) scale(${back(k / 24)})`}><rect x={-200} y={60} width={400} height={180} rx={14} fill="#f2e6cc" stroke={INK2} strokeWidth={7} /><path d="M-210,60 V-80 Q-210,-300 0,-300 Q210,-300 210,-80 V60 Z" fill="#e0a85c" stroke={INK2} strokeWidth={8} /><path d="M-210,-80 Q-210,-300 0,-300 Q210,-300 210,-80 Q0,-130 -210,-80 Z" fill="#8a4b1c" stroke={INK2} strokeWidth={7} />{Array.from({length: 14}, (_, i) => <circle key={i} cx={-160 + (i % 5) * 80} cy={-40 + Math.floor(i / 5) * 50} r={12} fill={i % 3 ? '#5a2e16' : '#e76f51'} stroke={INK2} strokeWidth={2} />)}{[0, 1, 2].map((i) => <path key={i} d={`M${-80 + i * 80},-330 q-20,-40 0,-80 q20,-40 0,-80`} stroke="#8a7a6a" strokeWidth={8} fill="none" opacity={0.3 + 0.3 * Math.sin(f * 0.08 + i)} />)}</g>
      <g transform="translate(1320,520)"><path d="M-200,40 Q-120,-120 0,-100 Q140,-140 220,40 Q100,120 -200,40 Z" fill="#e8c98f" stroke={INK2} strokeWidth={6} /><circle cx={-60} cy={-60} r={14} fill="#c1121f" /><text x={-60} y={-90} textAnchor="middle" fontFamily="Lilita" fontSize={46} fill={INK2}>MILAN</text></g>
    </svg><Big x={1320} y={260} k={k} t0={60} size={86} color="#ffd166">PANETTONE</Big><Peek c="IT" f={f} k={k} x={1730} /></>;
  } else if (img === 'beach') {
    body = <><svg style={{position: 'absolute', inset: 0, transform: cam}} width={W} height={H}>
      <circle cx={1500} cy={220} r={110} fill="#f4c542" stroke={INK2} strokeWidth={6} />{Array.from({length: 12}, (_, i) => { const a = (i / 12) * Math.PI * 2 + f * 0.01; return <line key={i} x1={1500 + Math.cos(a) * 140} y1={220 + Math.sin(a) * 140} x2={1500 + Math.cos(a) * 190} y2={220 + Math.sin(a) * 190} stroke="#f4c542" strokeWidth={10} strokeLinecap="round" />; })}
      <g transform="translate(1440,120) rotate(20)"><path d="M-60,40 Q0,-50 60,40 Z" fill="#c1121f" stroke={INK2} strokeWidth={5} /><rect x={-70} y={34} width={140} height={24} rx={12} fill="#fff" stroke={INK2} strokeWidth={4} /></g>
      <path d="M0,600 Q480,560 960,600 T1920,590 V700 H0 Z" fill="#6fb3d2" stroke={INK2} strokeWidth={6} />{Array.from({length: 8}, (_, i) => <path key={i} d={`M${((i * 260 + f * 2) % 2100) - 100},640 q40,-30 80,0 t80,0`} stroke="#fff" strokeWidth={6} fill="none" />)}
      <rect y={690} width={W} height={390} fill="#e8c98f" />
      <g transform="translate(700,760)"><rect x={-130} y={0} width={260} height={26} fill="#555" stroke={INK2} strokeWidth={5} /><line x1={-90} y1={26} x2={-110} y2={170} stroke="#555" strokeWidth={10} /><line x1={90} y1={26} x2={110} y2={170} stroke="#555" strokeWidth={10} />{[-80, -20, 40].map((x, i) => <path key={i} d={`M${x},-6 q26,-34 52,-6`} stroke="#ff7f50" strokeWidth={16} fill="none" strokeLinecap="round" />)}</g>
      <g transform="translate(330,520)"><rect x={-90} y={-130} width={180} height={190} rx={10} fill="#fffaf0" stroke={INK2} strokeWidth={6} /><rect x={-90} y={-130} width={180} height={50} fill="#c1121f" /><text y={-92} textAnchor="middle" fontFamily="Lilita" fontSize={36} fill="#fff">DEC</text><text y={30} textAnchor="middle" fontFamily="Lilita" fontSize={96} fill={INK2}>25</text></g>
    </svg><Big x={1000} y={330} k={k} t0={50} size={88} color="#ffd166">☀ 30°C ☀</Big><Peek c="AU" f={f} k={k} x={1700} /></>;
  } else if (img === 'parol') {
    const months = ['SEP', 'OCT', 'NOV', 'DEC']; const mi = Math.min(3, Math.floor(clamp((k - 40) / 200) * 4));
    body = <><svg style={{position: 'absolute', inset: 0, transform: cam}} width={W} height={H}>
      <g transform="translate(480,500)"><rect x={-170} y={-210} width={340} height={400} rx={16} fill="#fffaf0" stroke={INK2} strokeWidth={8} /><rect x={-170} y={-210} width={340} height={110} fill="#c1121f" /><text y={-130} textAnchor="middle" fontFamily="Lilita" fontSize={72} fill="#fff">{months[mi]}</text><text y={90} textAnchor="middle" fontFamily="Lilita" fontSize={170} fill={INK2}>♪</text>{[-110, -40, 40, 110].map((x) => <circle key={x} cx={x} cy={-215} r={12} fill={INK2} />)}</g>
      {Array.from({length: 1 + mi * 2}, (_, i) => { const x = 900 + (i % 4) * 230, y = 260 + Math.floor(i / 4) * 300; return <g key={i} transform={`translate(${x},${y + Math.sin(f * 0.05 + i) * 10}) scale(${back(clamp((k - 40 - i * 25) / 14)) * 0.9})`}><circle r={110} fill="#ffd166" opacity={0.2} /><path d="M0,-80 L22,-26 L78,-24 L34,10 L50,66 L0,34 L-50,66 L-34,10 L-78,-24 L-22,-26 Z" fill={['#e63946', '#ffd166', '#06d6a0', '#118ab2'][i % 4]} stroke={INK2} strokeWidth={6} /><path d="M-20,60 q-10,60 -30,100 M20,60 q10,60 30,100" stroke={INK2} strokeWidth={5} fill="none" /></g>; })}
    </svg><Big x={480} y={860} k={k} t0={40} size={64} color="#ffd166">4 MONTHS!</Big><Peek c="PH" f={f} k={k} x={1760} /></>;
  } else if (img === 'hoh') {
    const typed = 'H0H 0H0'.slice(0, Math.floor(clamp((k - 60) / 60) * 7));
    body = <><svg style={{position: 'absolute', inset: 0, transform: cam}} width={W} height={H}>
      <g transform={`translate(760,480) rotate(-4) scale(${back(k / 20)})`}><rect x={-440} y={-260} width={880} height={520} rx={16} fill="#fffaf0" stroke={INK2} strokeWidth={8} /><path d="M-440,-260 L0,60 L440,-260" stroke="#d8c9a6" strokeWidth={6} fill="none" /><rect x={260} y={-230} width={140} height={160} fill="#f2e6cc" stroke={INK2} strokeWidth={5} strokeDasharray="10 6" /><g transform="translate(290,-210)"><svg width={80} height={50} viewBox="0 0 80 50"><Flag c="CA" w={80} h={50} /></svg></g>
        <text x={-320} y={40} fontFamily="Fredoka" fontWeight={700} fontSize={46} fill={INK2}>SANTA CLAUS</text><text x={-320} y={100} fontFamily="Fredoka" fontWeight={700} fontSize={46} fill={INK2}>NORTH POLE</text><text x={-320} y={180} fontFamily="Fredoka" fontWeight={700} fontSize={84} fill="#c1121f" letterSpacing={6}>{typed}</text></g>
      {Array.from({length: 8}, (_, i) => { const t = ((k * 0.8 + i * 40) % 300) / 300; return <g key={i} transform={`translate(${1300 + t * 600},${150 + i * 90 - t * 200}) rotate(${-20 + i * 7})`} opacity={1 - t}><rect x={-50} y={-32} width={100} height={64} rx={6} fill="#fffaf0" stroke={INK2} strokeWidth={4} /><path d="M-50,-32 L0,6 L50,-32" stroke={INK2} strokeWidth={3} fill="none" /></g>; })}
    </svg><Big x={760} y={890} k={k} t0={140} size={78} color="#ffd166">HO HO HO!</Big><Peek c="CA" f={f} k={k} x={1700} /></>;
  } else if (img === 'lapland') {
    body = <><svg style={{position: 'absolute', inset: 0, transform: cam}} width={W} height={H}>
      <path d={`M0,${260 + Math.sin(f * 0.02) * 20} Q500,120 960,${240 - Math.sin(f * 0.03) * 30} T1920,200`} stroke="#5ec29a" strokeWidth={50} fill="none" opacity={0.45} /><path d="M0,330 Q600,200 1920,290" stroke="#9b7bff" strokeWidth={26} fill="none" opacity={0.3} />
      <path d="M0,640 Q480,560 960,620 T1920,600 V1080 H0 Z" fill="#f7f3ea" stroke={INK2} strokeWidth={6} />
      <path d="M0,720 H1920" stroke="#1d4e89" strokeWidth={8} strokeDasharray="30 18" /><text x={70} y={700} fontFamily="Lilita" fontSize={42} fill="#1d4e89">ARCTIC CIRCLE · 66°33′ N</text>
      {[[700, 700], [900, 690], [1100, 705]].map(([x, y], i) => <g key={i} transform={`translate(${x},${y})`}><rect x={-60} y={-80} width={120} height={80} fill="#b5523b" stroke={INK2} strokeWidth={5} /><path d="M-80,-80 L0,-150 L80,-80 Z" fill="#f7f3ea" stroke={INK2} strokeWidth={5} /><rect x={-16} y={-46} width={32} height={46} fill="#ffd27a" stroke={INK2} strokeWidth={3} /></g>)}
      {[0, 1, 2].map((i) => { const x = 1350 + i * 140 + Math.sin(f * 0.05 + i) * 6; return <g key={i} transform={`translate(${x},${820 + i * 12})`}><ellipse rx={60} ry={30} fill="#8a5a2b" stroke={INK2} strokeWidth={4} /><path d="M40,-20 q30,-40 40,-70" stroke="#8a5a2b" strokeWidth={14} strokeLinecap="round" fill="none" /><circle cx={84} cy={-92} r={18} fill="#8a5a2b" stroke={INK2} strokeWidth={4} />{[-1, 1].map((d) => <path key={d} d={`M${78 + d * 8},-108 l${d * 14},-30 l${d * 10},4 M${80 + d * 14},-128 l${d * 12},-6`} stroke="#5a3a1e" strokeWidth={5} fill="none" />)}{[-40, -15, 15, 40].map((lx) => <line key={lx} x1={lx} y1={20} x2={lx} y2={70} stroke="#5a3a1e" strokeWidth={8} />)}</g>; })}
    </svg><Big x={900} y={430} k={k} t0={40} size={84} color="#ffd166">ROVANIEMI</Big><Peek c="FI" f={f} k={k} x={300} /></>;
  } else if (img === 'sinterklaas') {
    const ph2 = k > d * 0.5; const sx = lerp(300, 1100, eIO(k / (d * 0.5)));
    body = <><svg style={{position: 'absolute', inset: 0, transform: cam}} width={W} height={H}>
      <path d="M0,700 Q480,670 960,700 T1920,690 V1080 H0 Z" fill="#9fb8c2" stroke={INK2} strokeWidth={6} />
      <g transform={`translate(${sx},${640 + Math.sin(f * 0.06) * 8})`}><path d="M-220,0 H240 L190,100 H-180 Z" fill="#8a5a2b" stroke={INK2} strokeWidth={7} /><line x1={0} y1={0} x2={0} y2={-340} stroke={INK2} strokeWidth={9} /><path d="M10,-320 Q130,-270 10,-190 Z M10,-180 Q150,-120 10,-40 Z" fill="#f7f1e3" stroke={INK2} strokeWidth={5} /><g transform="translate(-60,-380) scale(0.6)"><FlagPole c="NL" x={0} y={0} w={120} f={f} /></g></g>
      <g transform="translate(1560,640)"><rect x={-180} y={-160} width={360} height={160} fill="#f2e6cc" stroke={INK2} strokeWidth={6} />{[-120, -40, 40, 120].map((x) => <path key={x} d={`M${x - 36},-160 V-230 l36,-30 l36,30 V-160`} fill="#d8c9a6" stroke={INK2} strokeWidth={5} />)}<text y={40} textAnchor="middle" fontFamily="Lilita" fontSize={40} fill={INK2}>NEW AMSTERDAM</text></g>
    </svg>{!ph2 && <Big x={760} y={230} k={k} t0={20} size={92} color="#ffd166">SINTERKLAAS</Big>}{ph2 && <Big x={760} y={230} k={k} t0={d * 0.5} size={92} color="#c1121f">→ SANTA CLAUS</Big>}<Peek c="NL" f={f} k={k} x={1780} /></>;
  } else if (img === 'norad') {
    const ph2 = k > d * 0.45; const u2 = eOut((k - d * 0.45) / 30);
    body = <><svg style={{position: 'absolute', inset: 0, transform: cam}} width={W} height={H}>
      {!ph2 && <g><g transform="translate(600,500) rotate(-3)"><rect x={-360} y={-300} width={720} height={600} fill="#fffaf0" stroke={INK2} strokeWidth={8} /><text y={-200} textAnchor="middle" fontFamily="Lilita" fontSize={70} fill={INK2}>CALL SANTA!</text><text y={-120} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={34} fill={INK2}>KIDS, CALL ME ANY TIME</text><rect x={-260} y={-60} width={520} height={110} fill="#f2e6cc" stroke={INK2} strokeWidth={5} /><text y={18} textAnchor="middle" fontFamily="Lilita" fontSize={64} fill={INK2}>ME 2-6681</text><path d="M-250,0 L250,10" stroke="#c1121f" strokeWidth={12} opacity={eOut((k - 70) / 20)} /><text y={140} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={30} fill="#c1121f" opacity={eOut((k - 80) / 20)}>WRONG NUMBER!</text><text y={240} textAnchor="middle" fontFamily="Fredoka" fontWeight={600} fontSize={28} fill={INK2}>NEWSPAPER AD · 1955</text></g>
        <g transform={`translate(1380,520) rotate(${k > 90 ? Math.sin(f * 1.2) * 8 : 0})`}><path d="M-170,60 Q-170,-40 0,-40 Q170,-40 170,60 L140,140 H-140 Z" fill="#c1121f" stroke={INK2} strokeWidth={8} /><circle cy={60} r={70} fill="#fffaf0" stroke={INK2} strokeWidth={6} />{Array.from({length: 10}, (_, i) => <circle key={i} cx={Math.cos(i * 0.6 - 2.4) * 46} cy={60 + Math.sin(i * 0.6 - 2.4) * 46} r={10} fill="#ddd" stroke={INK2} strokeWidth={3} />)}<path d="M-190,-70 Q0,-170 190,-70 L170,-30 Q0,-100 -170,-30 Z" fill="#2b2b33" stroke={INK2} strokeWidth={7} />{k > 90 && <text y={-190} textAnchor="middle" fontFamily="Lilita" fontSize={60} fill="#c1121f">RING!</text>}</g></g>}
      {ph2 && <g opacity={u2}><g transform="translate(760,520)">{[80, 170, 260, 340].map((r) => <circle key={r} r={r} fill="none" stroke="#4f7a3a" strokeWidth={4} />)}<path d={`M0,0 L${Math.cos(f * 0.05) * 340},${Math.sin(f * 0.05) * 340} A340,340 0 0 0 ${Math.cos(f * 0.05 - 0.5) * 340},${Math.sin(f * 0.05 - 0.5) * 340} Z`} fill="#4f7a3a" opacity={0.3} /><circle cx={lerp(-250, 200, (k % 240) / 240)} cy={-120} r={14} fill="#c1121f" /></g><text x={1400} y={450} textAnchor="middle" fontFamily="Lilita" fontSize={64} fill={INK2}>TRACKING SANTA</text><text x={1400} y={540} textAnchor="middle" fontFamily="Lilita" fontSize={64} fill="#c1121f">EVERY DEC 24</text></g>}
    </svg>{ph2 && <Big x={1400} y={270} k={k} t0={d * 0.45 + 10} size={96} color="#ffd166">SINCE 1955</Big>}</>;
  } else if (img === 'tannenbaum') {
    const lu = eOut((k - d * 0.45) / 90);
    body = <><svg style={{position: 'absolute', inset: 0, transform: cam}} width={W} height={H}>
      <g transform="translate(420,700)"><g transform={`scale(${back(k / 20)})`}><MiniTree s={1.6} /></g><text y={130} textAnchor="middle" fontFamily="Lilita" fontSize={56} fill={INK2}>GERMANY · 1500s</text></g>
      <path d="M640,500 Q960,300 1300,500" stroke={INK2} strokeWidth={8} fill="none" strokeDasharray="700" strokeDashoffset={700 * (1 - lu)} />
      <g transform={`translate(${lerp(640, 1280, lu)},${500 - Math.sin(lu * Math.PI) * 190})`} opacity={lu > 0.02 && lu < 0.98 ? 1 : 0}><path d="M-50,0 H60 L40,30 H-36 Z" fill="#8a5a2b" stroke={INK2} strokeWidth={4} /><line x1={0} y1={0} x2={0} y2={-70} stroke={INK2} strokeWidth={4} /><path d="M4,-66 Q50,-40 4,-14 Z" fill="#f7f1e3" stroke={INK2} strokeWidth={3} /></g>
      <g transform="translate(1500,760)" opacity={eOut((k - d * 0.6) / 30)}><rect x={-220} y={-240} width={440} height={240} fill="#f2e6cc" stroke={INK2} strokeWidth={7} /><path d="M-250,-240 L0,-400 L250,-240 Z" fill="#b5523b" stroke={INK2} strokeWidth={7} /><rect x={-150} y={-190} width={140} height={120} fill="#ffd27a" stroke={INK2} strokeWidth={5} /><g transform="translate(-80,-80) scale(0.35)"><MiniTree /></g><rect x={60} y={-150} width={90} height={150} fill="#8a6a4a" stroke={INK2} strokeWidth={5} /><text y={90} textAnchor="middle" fontFamily="Lilita" fontSize={56} fill={INK2}>AMERICA · 1800s</text></g>
    </svg><Big x={980} y={190} k={k} t0={20} size={84} color="#ffd166">O TANNENBAUM</Big><Peek c="DE" f={f} k={k} x={1780} acc={['scarf', 'beanie']} /></>;
  }
  return <CutFrame k={k} label={p.label} year={p.year} src={p.src || ''}>{body}</CutFrame>;
};

// ---------------------------------------------------------------- giant Christmas card
const NOTES: [string, string, number, number, number, string][] = [
  ['UK', 'Cheers, old chap!', 330, 450, -4, '#1d4e89'], ['MX', '¡Feliz Navidad, amigo!', 800, 440, 3, '#2a9d8f'], ['JP', 'Merry Christmas! 🍗', 1250, 455, -2, '#c1121f'],
  ['IT', 'Buon Natale!', 1640, 470, 4, '#2a9d8f'], ['AU', "G'day & Merry Xmas!", 360, 590, 3, '#1d4e89'], ['CA', 'Sorry I was late!', 800, 600, -3, '#c1121f'],
  ['PH', 'Maligayang Pasko!', 1250, 610, 2, '#7b2cbf'], ['FI', 'Hyvää joulua', 1640, 630, -3, '#1d4e89'], ['NL', 'Vrolijk kerstfeest!', 380, 750, -2, '#e76f51'],
  ['BR', 'Feliz Natal! ☀', 800, 770, 4, '#2a9d8f'], ['DE', 'Frohe Weihnachten!', 1250, 770, -4, '#c1121f'], ['DE', 'Frohe Weihnachten!! ✎', 1640, 790, 3, '#c1121f'],
];
const BigCardScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start;
  const open = eOut(k / 30);
  const lastL = lineAt(f);
  return <AbsoluteFill style={{overflow: 'hidden', background: 'linear-gradient(180deg,#123a2a,#0b2219)'}}>
    <svg style={{position: 'absolute', inset: 0}} width={W} height={H}><Snow f={f} n={90} w={W} h={H} sp={1.2} /></svg>
    <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>
      <g transform={`translate(960,${lerp(1300, 600, open)}) rotate(${lerp(10, -1.5, open)})`}>
        <rect x={-860} y={-340} width={1720} height={690} rx={50} fill="#fffdf6" stroke={INK} strokeWidth={10} />
        <rect x={-830} y={-310} width={1660} height={630} rx={36} fill="none" stroke="#c1121f" strokeWidth={6} strokeDasharray="22 14" />
        {[-800, 800].map((x) => <g key={x} transform={`translate(${x},-290)`}>{[0, 1, 2].map((i) => <ellipse key={i} cx={(i - 1) * 34} cy={Math.abs(i - 1) * 10} rx={34} ry={16} fill="#2a7d4f" stroke={INK} strokeWidth={3} transform={`rotate(${(i - 1) * 35})`} />)}{[0, 1, 2].map((i) => <circle key={'b' + i} cx={(i - 1) * 14} cy={14} r={10} fill="#e63946" stroke={INK} strokeWidth={3} />)}</g>)}
        <text y={-215} textAnchor="middle" fontFamily="Lilita" fontSize={86} fill="#c1121f" stroke={INK} strokeWidth={4} paintOrder="stroke">MERRY CHRISTMAS, AMERICA!</text>
      </g>
    </svg>
    {['UK', 'MX', 'JP', 'IT', 'AU', 'CA', 'PH', 'FI', 'NL', 'BR', 'FR', 'KR', 'IN', 'SE'].map((c, i) => <div key={c} style={{position: 'absolute', left: 140 + i * 128 - 22, top: lerp(1200, 150, eOut((k - 10 - i * 3) / 26)) + Math.sin(f * 0.1 + i) * 6 - 22, width: 88, height: 88}}><Ball c={c} r={40} e="laugh" t={f + i * 7} look={0} blinkSeed={i} rot={Math.sin(f * 0.08 + i) * 8} acc={ACC[c]} /></div>)}
    {NOTES.map(([c, txt, x, y, rot, col], i) => { const u = eOut((k - 30 - i * 6) / 14); const yy = y - 600 + lerp(1300, 600, open); return <div key={i} style={{position: 'absolute', left: x, top: yy, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${u})`, display: 'flex', alignItems: 'center', gap: 10, fontFamily: 'Fredoka', fontWeight: 700, fontSize: 38, color: col, whiteSpace: 'nowrap'}}><FlagDot c={c} s={36} />{txt}</div>; })}
    <Char a={{c: 'US', x: 200, y: 960, r: 120, e: lastL && lastL.spk === 'US' ? 'cry' : 'laugh', look: 1, lookY: -0.4}} f={f} />
    <Char a={{c: 'DE', x: 1720, y: 965, r: 118, e: lastL && lastL.spk === 'DE' ? 'happy' : 'calm', look: -1, lookY: -0.3}} f={f} ex={{acc: ['scarf', 'beanie']}} />
    {lastL && lastL.start >= s.start && (lastL.spk === 'US' || lastL.spk === 'DE') && <Bubble l={lastL} f={f} x={lastL.spk === 'US' ? 260 : 1660} y={800} />}
    <Narration f={f} />
  </AbsoluteFill>;
};

const QuestionScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start;
  return <AbsoluteFill style={{overflow: 'hidden', background: 'radial-gradient(ellipse at 50% 40%, #7a1f2b, #2a0d14)'}}>
    <svg style={{position: 'absolute', inset: 0}} width={W} height={H}><Snow f={f} n={80} w={W} h={H} sp={1.2} /></svg>
    <div style={{position: 'absolute', left: 0, right: 0, top: 200, textAlign: 'center', transform: `scale(${back(k / 12)})`, fontFamily: 'Lilita', fontSize: 104, lineHeight: 1.08, color: '#ffd166', WebkitTextStroke: '4px #1b1430', textShadow: '0 8px 0 #1b1430'}}>WHO WOULD COME TO YOUR<br />CHRISTMAS DINNER FIRST?</div>
    {['DE', 'US', 'UK', 'MX', 'JP', 'CA', 'AU', 'BR'].map((c, i) => <Char key={c} a={{c, x: 250 + i * 203, y: 860 + (i % 2) * 24 + (1 - eOut((k - i * 3) / 16)) * 300, r: 80, e: 'laugh', look: i < 4 ? 1 : -1}} f={f + i * 13} ex={{acc: ACC[c]}} />)}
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

export const XmasUSA: React.FC = () => {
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
