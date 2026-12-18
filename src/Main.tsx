// Generic "Nobody came..." countryball engine (The USA Map), 1080p60. Video-specific art lives in Theme.tsx / ThemeScenes.tsx
import React from 'react';
import {AbsoluteFill, staticFile, useCurrentFrame, delayRender, continueRender} from 'remotion';
import {Ball, Expr, FlagDot, INK} from './Chars';
import {TL, W, H, clamp, eOut, eIO, back, lerp, hash, NAME, CROWD, ACC, LINES, SCENES, lineAt, amp, optAt, linesIn, Char, Bubble, Narration, Shout, CTA, HOST, GUEST} from './Core';
import {Room} from './Room';
import {Ext, Trek, Porch, CutArt, Particles, MapScene, PAL} from './ThemeScenes';

const fh = delayRender('fonts');
Promise.all([
  new FontFace('Lilita', `url(${staticFile('lilita.woff2')})`).load(),
  new FontFace('Fredoka', `url(${staticFile('fredoka700.woff2')})`, {weight: '700'}).load(),
  new FontFace('Fredoka', `url(${staticFile('fredoka600.woff2')})`, {weight: '600'}).load(),
]).then((fs) => { fs.forEach((f) => document.fonts.add(f)); continueRender(fh); }).catch(() => continueRender(fh));

export const FRAMES = TL.total as number;
const XF = 16;

const TitleCard: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start;
  return <AbsoluteFill style={{overflow: 'hidden'}}>
    <AbsoluteFill style={{filter: 'blur(14px) saturate(.7) brightness(.7)', transform: 'scale(1.1)'}}><Room s={SCENES[0]} f={SCENES[0].end - 2} /></AbsoluteFill>
    <svg style={{position: 'absolute', inset: 0}} width={W} height={H}><Particles f={f} n={30} /></svg>
    <div style={{position: 'absolute', left: 430, top: 320, width: 1060, padding: '40px 0 46px', borderRadius: 30, background: 'rgba(255,248,232,.92)', border: `6px solid ${INK}`, boxShadow: `0 12px 0 ${INK}, 0 30px 80px rgba(0,0,0,.4)`, textAlign: 'center', opacity: eOut(k / 10), transform: `scale(${0.9 + 0.1 * eOut(k / 16)})`}}>
      <div style={{fontFamily: 'Lilita', fontSize: 62, color: PAL.dark, letterSpacing: 4}}>{TL.title1}</div>
      <div style={{fontFamily: 'Lilita', fontSize: 136, lineHeight: 1.05, color: PAL.gold, WebkitTextStroke: `6px ${INK}`, textShadow: `0 10px 0 ${INK}`, opacity: eOut((k - 30) / 10), transform: `scale(${0.85 + 0.15 * eOut((k - 30) / 16)})`}}>{TL.title2}</div>
    </div>
  </AbsoluteFill>;
};

const Msgs: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start;
  const texts: [string, string][] = TL.texts;
  const ang = LINES.find((l) => l.spk === HOST && l.start >= s.start && l.start < s.end);
  const eH: Expr = ang && f >= ang.start ? 'angry' : k > 60 ? 'sad' : 'normal';
  const nShown = Math.min(texts.length, Math.max(0, Math.floor((k - 50) / 42) + 1));
  const lastL = lineAt(f);
  return <AbsoluteFill style={{overflow: 'hidden', background: PAL.msgsBg}}>
    <svg width={W} height={H} style={{position: 'absolute'}}><Particles f={f} n={40} /></svg>
    <div style={{position: 'absolute', left: 700, top: 60, width: 520, height: 960, borderRadius: 64, background: '#111', border: `8px solid ${INK}`, boxShadow: '0 40px 80px rgba(0,0,0,.5)', transform: `translateY(${(1 - eOut(k / 24)) * 600}px) rotate(${-2 + Math.sin(f * 0.02) * 0.6}deg)`}}>
      <div style={{position: 'absolute', left: 16, top: 16, right: 16, bottom: 16, borderRadius: 50, background: '#f2f2f7', overflow: 'hidden'}}>
        <div style={{height: 96, background: '#fff', borderBottom: '2px solid #ddd', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, fontFamily: 'Fredoka', fontWeight: 700, fontSize: 28, color: INK}}><FlagDot c={HOST} s={44} />{TL.groupName}</div>
        {texts.map(([c, t], i) => { const u = eOut((k - 50 - i * 42) / 12); if (i >= nShown) return null; return <div key={c} style={{margin: '18px 18px 0', display: 'flex', gap: 12, alignItems: 'flex-start', opacity: u, transform: `translateY(${(1 - u) * 20}px)`}}>
          <FlagDot c={c} s={52} />
          <div style={{background: '#fff', borderRadius: 22, padding: '10px 18px', border: '2px solid #e2e2e2', maxWidth: 360}}>
            <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 20, color: '#8e8e93'}}>{NAME[c]}</div>
            <div style={{fontFamily: 'Fredoka', fontWeight: 600, fontSize: 26, color: INK, lineHeight: 1.18}}>{t}</div>
          </div>
        </div>; })}
      </div>
    </div>
    {texts.map(([c], i) => { const kk = k - 50 - i * 42; if (kk < 0 || kk > 36) return null; return <div key={'n' + c} style={{position: 'absolute', left: 1250, top: 180 + i * 60, fontFamily: 'Lilita', fontSize: 50, color: '#ff4d4d', WebkitTextStroke: `3px ${INK}`, opacity: Math.sin((kk / 36) * Math.PI), transform: `translateY(${-kk * 1.5}px)`}}>✘ CANCELLED</div>; })}
    <Char a={{c: HOST, x: 330, y: 850, r: 130, e: eH, look: 1, lookY: -0.3}} f={f} />
    {lastL && lastL.spk === HOST && lastL.start >= s.start && <Bubble l={lastL} f={f} x={330} y={690} />}
    <Narration f={f} />
  </AbsoluteFill>;
};

const PAPER = '#efe3c8';
const CutFrame: React.FC<{k: number; label: string; year: string; src: string; children: any}> = ({k, label, year, src, children}) => <AbsoluteFill style={{background: PAPER, overflow: 'hidden'}}>
  <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>{Array.from({length: 40}, (_, i) => <circle key={i} cx={hash(i * 13) * W} cy={hash(i * 7) * H} r={40 + hash(i) * 120} fill="#e6d6b4" opacity={0.25} />)}</svg>
  {children}
  <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 96, background: 'rgba(59,47,36,.94)', transform: `translateY(${(1 - eOut(k / 18)) * 100}px)`, display: 'flex', alignItems: 'center', padding: '0 40px', gap: 22}}>
    <div style={{padding: '6px 16px', borderRadius: 10, background: label === 'MYTH BUSTED' ? '#c1121f' : '#2a9d5c', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 24, color: '#fff', letterSpacing: 1.5, transform: `scale(${back((k - 8) / 12)})`}}>{label === 'MYTH BUSTED' ? '✘ MYTH' : '✔ REAL FACT'}</div>
    <div style={{display: 'flex', flexDirection: 'column'}}>
      <div style={{fontFamily: 'Lilita', fontSize: 38, color: '#f6e7c1', letterSpacing: 2, lineHeight: 1.05}}>{label}</div>
      <div style={{fontFamily: 'Fredoka', fontWeight: 600, fontSize: 20, color: '#cdbb93'}}>{src}</div>
    </div>
    <div style={{marginLeft: 'auto', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 30, color: '#ffd166', letterSpacing: 2}}>{year}</div>
  </div>
  <AbsoluteFill style={{boxShadow: 'inset 0 0 200px rgba(90,60,20,.35)'}} />
</AbsoluteFill>;
const CutScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start, d = s.end - s.start, p = s.p;
  const z = 1 + 0.05 * eIO(k / Math.max(1, d));
  return <CutFrame k={k} label={p.label} year={p.year} src={p.src}>
    <AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: '50% 45%'}}><CutArt img={p.img} f={f} k={k} d={d} /></AbsoluteFill>
  </CutFrame>;
};

const BigCardScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start;
  const open = eOut(k / 34);
  const lastL = lineAt(f);
  const notes: [string, string, number][] = TL.notes;
  const cols = ['#1d4e89', '#2a9d8f', '#c1121f', '#7b2cbf', '#e76f24'];
  return <AbsoluteFill style={{overflow: 'hidden', background: PAL.cardBg}}>
    <svg style={{position: 'absolute', inset: 0}} width={W} height={H}><Particles f={f} n={40} /></svg>
    <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>
      <g transform={`translate(960,${lerp(1300, 600, open)}) rotate(${lerp(8, -1.5, open)})`}>
        <rect x={-860} y={-340} width={1720} height={690} rx={30} fill="#c8935a" stroke={INK} strokeWidth={10} />
        <rect x={-830} y={-310} width={1660} height={630} rx={20} fill="#d9a86c" stroke="#8a5a2b" strokeWidth={6} />
        {Array.from({length: 40}, (_, i) => <circle key={i} cx={-800 + hash(i) * 1600} cy={-290 + hash(i * 3) * 580} r={4} fill="#a87a45" />)}
        <text y={-225} textAnchor="middle" fontFamily="Lilita" fontSize={84} fill="#fff8e8" stroke={INK} strokeWidth={5} paintOrder="stroke">{TL.cardTitle}</text>
      </g>
    </svg>
    {CROWD.map((c, i) => <div key={c} style={{position: 'absolute', left: 170 + i * 140 - 22, top: lerp(1200, 140, eOut((k - 10 - i * 3) / 30)) - 22, width: 88, height: 88}}><Ball c={c} r={40} e="laugh" t={f + i * 7} look={0} blinkSeed={i} rot={Math.sin(f * 0.04 + i) * 4} acc={ACC[c]} /></div>)}
    {notes.map(([c, txt, rot], i) => { const x = 330 + (i % 4) * 430, y = 430 + Math.floor(i / 4) * 160; const u = eOut((k - 30 - i * 7) / 14); const yy = y - 600 + lerp(1300, 600, open); return <div key={i} style={{position: 'absolute', left: x, top: yy, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${0.8 + 0.2 * u})`, opacity: u, display: 'flex', alignItems: 'center', gap: 10, padding: '10px 20px', background: '#fff8e8', border: `4px solid ${INK}`, borderRadius: 10, boxShadow: '0 6px 0 rgba(0,0,0,.3)', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 30, color: cols[i % 5], whiteSpace: 'nowrap'}}><FlagDot c={c} s={38} />{txt}</div>; })}
    <Char a={{c: HOST, x: 200, y: 960, r: 120, e: lastL && lastL.spk === HOST ? 'laugh' : 'happy', look: 1, lookY: -0.4}} f={f} />
    <Char a={{c: GUEST, x: 1720, y: 965, r: 118, e: lastL && lastL.spk === GUEST ? 'happy' : 'calm', look: -1, lookY: -0.3}} f={f} />
    {lastL && lastL.start >= s.start && (lastL.spk === HOST || lastL.spk === GUEST) && <Bubble l={lastL} f={f} x={lastL.spk === HOST ? 260 : 1660} y={800} />}
    <Narration f={f} />
  </AbsoluteFill>;
};

const QuestionScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start;
  const cast = [GUEST, HOST, ...CROWD.slice(0, 6)];
  return <AbsoluteFill style={{overflow: 'hidden', background: PAL.qBg}}>
    <svg style={{position: 'absolute', inset: 0}} width={W} height={H}><Particles f={f} n={50} /></svg>
    <div style={{position: 'absolute', left: 0, right: 0, top: 190, textAlign: 'center', opacity: eOut(k / 8), transform: `scale(${0.9 + 0.1 * eOut(k / 14)})`, fontFamily: 'Lilita', fontSize: 100, lineHeight: 1.08, color: PAL.gold, WebkitTextStroke: `4px ${INK}`, textShadow: `0 8px 0 ${INK}`}} dangerouslySetInnerHTML={{__html: TL.question}} />
    {cast.map((c, i) => <Char key={c} a={{c, x: 250 + i * 203, y: 860 + (i % 2) * 24 + (1 - eOut((k - i * 3) / 18)) * 300, r: 80, e: 'laugh', look: i < 4 ? 1 : -1}} f={f + i * 13} ex={{acc: ACC[c], lively: 1}} />)}
  </AbsoluteFill>;
};

const Scene: React.FC<{s: any; f: number}> = ({s, f}) => {
  if (s.type === 'room') return <Room s={s} f={f} />;
  if (s.type === 'ext') return <Ext s={s} f={f} />;
  if (s.type === 'titlecard') return <TitleCard s={s} f={f} />;
  if (s.type === 'msgs') return <Msgs s={s} f={f} />;
  if (s.type === 'storm') return <Trek s={s} f={f} />;
  if (s.type === 'porch') return <Porch s={s} f={f} />;
  if (s.type === 'cut') return <CutScene s={s} f={f} />;
  if (s.type === 'map') return <MapScene s={s} f={f} />;
  if (s.type === 'bigcard') return <BigCardScene s={s} f={f} />;
  if (s.type === 'question') return <QuestionScene s={s} f={f} />;
  return null;
};
const sameSet = (a: any, b: any) => a.type === 'room' && b.type === 'room';

export const Main: React.FC = () => {
  const f = useCurrentFrame();
  let i = SCENES.findIndex((s) => s.start <= f && f < s.end);
  if (i < 0) i = f < SCENES[0].start ? 0 : SCENES.length - 1;
  const s = SCENES[i];
  const prev = i > 0 ? SCENES[i - 1] : null;
  const kk = f - s.start;
  const xf = prev && kk < XF && !sameSet(prev, s);
  const u = xf ? eIO(kk / XF) : 1;
  return <AbsoluteFill style={{background: '#2a0d14'}}>
    {xf && prev && <AbsoluteFill style={{transform: `scale(${1 + u * 0.06})`, filter: `blur(${u * 6}px)`}}><Scene s={prev} f={f} /></AbsoluteFill>}
    <AbsoluteFill style={{opacity: u, transform: xf ? `scale(${1.06 - u * 0.06})` : undefined}}><Scene s={s} f={f} /></AbsoluteFill>
    {(s.type === 'room' || s.type === 'ext' || s.type === 'map') && <Narration f={f} />}
    {s.type === 'cut' && <Narration f={f} bottom={122} />}
    {s.type === 'room' && <Shout f={f} />}
    <CTA f={f} />
  </AbsoluteFill>;
};
